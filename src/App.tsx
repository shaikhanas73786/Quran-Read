import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { AlertCircle } from 'lucide-react';
import { Header } from './components/Header';
import { HeroCard } from './components/HeroCard';
import { HistoryView } from './components/HistoryView';
import { MenuSheet } from './components/MenuSheet';
import { NamePickerSheet } from './components/NamePickerSheet';
import { PersonCard } from './components/PersonCard';
import { PersonView } from './components/PersonView';
import { PillTabs, type TabKey } from './components/PillTabs';
import { ProgressSheet } from './components/ProgressSheet';
import { SkeletonList } from './components/SkeletonList';
import { Toast } from './components/Toast';
import { WarningsSheet } from './components/WarningsSheet';
import { useAppData } from './hooks/useAppData';
import { useIdentity } from './hooks/useIdentity';
import { useReducedMotion } from './hooks/useReducedMotion';
import type { ToastMessage } from './types';
import { hapticSuccess } from './utils/haptics';

export function App() {
  const reducedMotion = useReducedMotion();
  const { myPersonId, selectIdentity } = useIdentity();
  const {
    loading,
    loadError,
    cycleInfo,
    dedicationText,
    derivedPeople,
    groupFractionSum,
    groupPercent,
    warningPeople,
    pastCycles,
    updateProgress,
    updateRukuCount,
  } = useAppData();

  const [activeTab, setActiveTab] = useState<TabKey>('all');
  const [openedPersonId, setOpenedPersonId] = useState<string | null>(null);
  const [activePaara, setActivePaara] = useState<number | null>(null);

  const [namePickerOpen, setNamePickerOpen] = useState(false);
  const [warningsOpen, setWarningsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const celebratedRef = useRef<Set<string>>(new Set());

  const showToast = useCallback(
    (
      message: string,
      type: ToastMessage['type'] = 'info',
      actionLabel?: string,
      onAction?: () => void,
    ) => {
      const id = Date.now();
      setToast({ id, message, type, actionLabel, onAction });
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, actionLabel ? 5500 : 2800);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const fireCelebration = useCallback(
    (celebrationKey: string) => {
      if (celebratedRef.current.has(celebrationKey)) return;
      celebratedRef.current.add(celebrationKey);
      void hapticSuccess();
      if (reducedMotion) return;
      confetti({
        particleCount: 55,
        spread: 68,
        startVelocity: 32,
        decay: 0.91,
        ticks: 75,
        origin: { y: 0.65 },
        colors: ['#2ECC8A', '#43DF9D', '#FFFFFF', '#7CF2BC'],
      });
    },
    [reducedMotion],
  );

  const myPerson = useMemo(
    () => derivedPeople.find((p) => p.person.id === myPersonId) ?? null,
    [derivedPeople, myPersonId],
  );

  const activePerson = useMemo(() => {
    if (openedPersonId) {
      return derivedPeople.find((p) => p.person.id === openedPersonId) ?? null;
    }
    if (activeTab === 'mine' && myPerson) {
      return myPerson;
    }
    return null;
  }, [derivedPeople, openedPersonId, activeTab, myPerson]);

  const activePaaraStatus = useMemo(() => {
    if (activePaara === null || !activePerson) return null;
    return activePerson.paareStatuses.find((s) => s.paara === activePaara) ?? null;
  }, [activePaara, activePerson]);

  const handleTabChange = (tab: TabKey) => {
    setOpenedPersonId(null);
    if (tab === 'mine' && !myPersonId) {
      setActiveTab('mine');
      setNamePickerOpen(true);
      return;
    }
    setActiveTab(tab);
  };

  const handleSaveProgressWithCelebration = useCallback(
    async (paara: number, fraction: number, doneRuku: number | null) => {
      const prevOwner = derivedPeople.find((p) => p.paare.includes(paara));
      const prevPaaraStatus = prevOwner?.paareStatuses.find((s) => s.paara === paara);
      const wasPaaraComplete = prevPaaraStatus?.isComplete ?? false;
      const wasPersonComplete = prevOwner?.isComplete ?? false;

      const res = await updateProgress(paara, fraction, doneRuku);
      if (res.ok) {
        const isNowPaaraComplete = fraction >= 0.999999;
        if (!wasPaaraComplete && isNowPaaraComplete) {
          fireCelebration(`c${cycleInfo.cycleNumber}_p${paara}`);
          if (prevOwner && !wasPersonComplete) {
            const otherAllComplete = prevOwner.paareStatuses
              .filter((s) => s.paara !== paara)
              .every((s) => s.isComplete);
            if (otherAllComplete) {
              fireCelebration(`c${cycleInfo.cycleNumber}_person_${prevOwner.person.id}`);
              showToast(`MashaAllah! ${prevOwner.person.name} ke saare paare complete ho gaye!`, 'success');
            }
          }
        }
      }
      return res;
    },
    [derivedPeople, updateProgress, fireCelebration, cycleInfo.cycleNumber, showToast],
  );

  const screenKey = openedPersonId
    ? `person-${openedPersonId}`
    : activeTab === 'mine' && myPerson
      ? `mine-${myPerson.person.id}`
      : `tab-${activeTab}`;

  return (
    <div className="app-shell">
      <Header
        warningCount={warningPeople.length}
        onMenuClick={() => setMenuOpen(true)}
        onBellClick={() => setWarningsOpen(true)}
        onTitleClick={() => {
          setOpenedPersonId(null);
          setActiveTab('all');
        }}
      />

      {loadError && (
        <div
          role="alert"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 13px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--warning-bg)',
            border: '1px solid var(--warning-border)',
            color: 'var(--warning-text)',
            fontSize: 12.5,
          }}
        >
          <AlertCircle size={16} style={{ flexShrink: 0 }} />
          <span>{loadError}</span>
        </div>
      )}

      {loading ? (
        <SkeletonList count={6} />
      ) : (
        <>
          <HeroCard
            cycleInfo={cycleInfo}
            groupFractionSum={groupFractionSum}
            groupPercent={groupPercent}
            dedicationText={dedicationText}
            myName={myPerson?.person.name ?? null}
            onChangeNameClick={() => setNamePickerOpen(true)}
            onPickNameClick={() => setNamePickerOpen(true)}
            reducedMotion={reducedMotion}
          />

          <PillTabs
            active={openedPersonId ? (openedPersonId === myPersonId ? 'mine' : 'all') : activeTab}
            onChange={handleTabChange}
            reducedMotion={reducedMotion}
          />

          <main>
            <AnimatePresence mode="wait">
              <motion.div
                key={screenKey}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: reducedMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                {activePerson ? (
                  <PersonView
                    data={activePerson}
                    cycleNumber={cycleInfo.cycleNumber}
                    daysLeft={cycleInfo.daysLeft}
                    isMe={activePerson.person.id === myPersonId}
                    showBackButton={openedPersonId !== null}
                    onBack={() => setOpenedPersonId(null)}
                    onClaimIdentity={() => {
                      selectIdentity(activePerson.person.id);
                      showToast(`Assalamu alaikum, ${activePerson.person.name}!`, 'success');
                    }}
                    onChangeName={() => setNamePickerOpen(true)}
                    onSelectPaara={(status) => setActivePaara(status.paara)}
                    reducedMotion={reducedMotion}
                  />
                ) : activeTab === 'history' ? (
                  <HistoryView pastCycles={pastCycles} reducedMotion={reducedMotion} />
                ) : activeTab === 'mine' ? (
                  <div
                    style={{
                      padding: '26px 18px',
                      borderRadius: 'var(--radius-lg)',
                      backgroundColor: 'var(--card-bg)',
                      border: '1px solid var(--card-border)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      textAlign: 'center',
                      gap: 12,
                    }}
                  >
                    <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>
                      Pehle apna naam chuniye
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                      Isse aapke apne paare seedhe yahan khul jayenge.
                    </div>
                    <button
                      onClick={() => setNamePickerOpen(true)}
                      style={{
                        minHeight: 46,
                        padding: '0 22px',
                        borderRadius: 'var(--radius-pill)',
                        background: 'linear-gradient(135deg, var(--accent-bright), var(--accent))',
                        color: 'var(--accent-text-dark)',
                        fontSize: 14,
                        fontWeight: 700,
                      }}
                    >
                      Apna naam chuniye
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                    {derivedPeople.map((entry) => (
                      <PersonCard
                        key={entry.person.id}
                        data={entry}
                        daysLeft={cycleInfo.daysLeft}
                        isMe={entry.person.id === myPersonId}
                        onClick={() => setOpenedPersonId(entry.person.id)}
                        reducedMotion={reducedMotion}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        </>
      )}

      {/* Bottom sheets */}
      <ProgressSheet
        open={activePaara !== null && activePaaraStatus !== null}
        status={activePaaraStatus}
        onClose={() => setActivePaara(null)}
        onSaveProgress={handleSaveProgressWithCelebration}
        onSaveRukuCount={updateRukuCount}
        onErrorToast={(msg, retry) =>
          showToast(msg, 'error', retry ? 'Retry' : undefined, retry)
        }
        reducedMotion={reducedMotion}
      />

      <NamePickerSheet
        open={namePickerOpen}
        people={derivedPeople}
        selectedId={myPersonId}
        onSelect={(personId) => {
          selectIdentity(personId);
          setNamePickerOpen(false);
          const chosen = derivedPeople.find((p) => p.person.id === personId);
          if (chosen) {
            showToast(`Assalamu alaikum, ${chosen.person.name}!`, 'success');
          }
          if (activeTab === 'mine') {
            setOpenedPersonId(null);
          }
        }}
        onClose={() => setNamePickerOpen(false)}
        reducedMotion={reducedMotion}
      />

      <WarningsSheet
        open={warningsOpen}
        daysLeft={cycleInfo.daysLeft}
        warnings={warningPeople}
        onOpenPerson={(personId) => setOpenedPersonId(personId)}
        onClose={() => setWarningsOpen(false)}
        reducedMotion={reducedMotion}
      />

      <MenuSheet
        open={menuOpen}
        cycleInfo={cycleInfo}
        myName={myPerson?.person.name ?? null}
        onChangeName={() => setNamePickerOpen(true)}
        onClose={() => setMenuOpen(false)}
        reducedMotion={reducedMotion}
      />

      <Toast
        toast={toast}
        onDismiss={() => setToast(null)}
        reducedMotion={reducedMotion}
      />
    </div>
  );
}

export default App;
