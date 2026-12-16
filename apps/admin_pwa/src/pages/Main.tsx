import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import styled from '@emotion/styled';
import { useNavigate } from 'react-router-dom';
import { StudentCheckBox, Navbar } from '../components/index';
import { PageBox, ScrollBox } from '../styles/index';
import { useLogout } from '../queries/useLogout';
import { useCheckRoom } from '../queries/useCheckRoom';
import { useRoomCheck } from '../queries/useRoomCheck';
import { useRoomStudents } from '../queries/useRoomStudents';
import { getErrorMessage } from '../utils/error';
import { toCheckRequest, toRoomStatus, type RoomStatus } from '../utils/check';
import { toDateKey } from '../utils/date';
import { useHorizontalSwipe } from '../hooks/useHorizontalSwipe';
import { clearTokens } from '../utils/auth';

const ZONE_CHECK_DAYS = [2, 5];

const ScrollBoxStyle = {
  marginTop: "10%",
  touchAction: "pan-y",
  userSelect: "none",
  viewTransitionName: "room",
} as const;

const TopBar = styled.div`
  width: 100%;
  flex-shrink: 0;
  box-sizing: border-box;
  padding: 8px 14px 0;
  display: flex;
  justify-content: flex-end;
`;

const LogoutButton = styled.button`
  background: #fff;
  color: #dc2626;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 10px 24px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background: #fee2e2;
    border-color: #dc2626;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

const SaveStatus = styled.div<{ $tone: 'muted' | 'success' | 'error' }>`
  width: 100%;
  min-height: 36px;
  flex-shrink: 0;
  box-sizing: border-box;
  padding: 8px 14px;
  border-top: 1px solid #f1eff6;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 700;
  color: ${({ $tone }) =>
    $tone === 'success' ? '#16a34a' : $tone === 'error' ? '#f84f4f' : '#8f87a3'};
`;

const RetryButton = styled.button`
  border: none;
  background: none;
  padding: 0;
  color: #7c3aed;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
`;

const draftsKey = "checkDrafts";

function loadDrafts(date: string): Record<number, RoomStatus> {
  const stored = localStorage.getItem(draftsKey);
  if (!stored) return {};

  const data = JSON.parse(stored);
  return data.date === date ? data.drafts : {};
}

const AUTO_SAVE_DELAY = 1000;

type SaveState = 'waiting' | 'saving' | 'saved' | Error;

function HomePage() {
  const today = toDateKey(new Date());

  const [currentFloor, setCurrentFloor] = useState<1 | 2 | 3 | 4 | 5>(2);
  const [currentRoomIdx, setCurrentRoomIdx] = useState<number>(0);
  const [drafts, setDrafts] = useState(() => loadDrafts(today));

  const {
    data: rooms,
    error: roomsError,
    isLoading: isLoadingRooms,
  } = useRoomStudents();
  const floorRooms = (rooms ?? [])
    .map((room) => room.roomNumber)
    .filter((roomNumber) => Math.floor(roomNumber / 100) === currentFloor);
  const roomIdx = Math.max(0, Math.min(currentRoomIdx, floorRooms.length - 1));
  const currentRoom = floorRooms[roomIdx] ?? 0;
  const {
    data: savedResult,
    error: loadError,
    isSuccess: isLoaded,
    isLoading: isLoadingCheck,
    refetch,
  } = useRoomCheck(currentRoom, today);
  const { mutateAsync: checkRoom } = useCheckRoom();
  const [saveStates, setSaveStates] = useState<Record<number, SaveState>>({});
  const timers = useRef(new Map<number, number>());
  const latest = useRef(new Map<number, RoomStatus>());

  const students = rooms?.find((room) => room.roomNumber === currentRoom);
  const draft = drafts[currentRoom];
  const status = draft ?? toRoomStatus(savedResult ?? null);
  const saveState = saveStates[currentRoom];
  const errorMessage = getErrorMessage(
    (saveState instanceof Error ? saveState : null) ?? loadError ?? roomsError,
  );

  const updateDraft = (room: number, next: RoomStatus | null) => {
    setDrafts((prev) => {
      const updated = { ...prev };
      if (next) {
        updated[room] = next;
      } else {
        delete updated[room];
      }
      localStorage.setItem(draftsKey, JSON.stringify({ date: today, drafts: updated }));
      return updated;
    });
  };

  const setSaveState = (room: number, state: SaveState) => {
    setSaveStates((prev) => ({ ...prev, [room]: state }));
  };

  const save = async (room: number, next: RoomStatus) => {
    setSaveState(room, 'saving');
    try {
      await checkRoom({ roomNumber: room, body: toCheckRequest(today, next) });
      if (latest.current.get(room) !== next) return;
      latest.current.delete(room);
      updateDraft(room, null);
      setSaveState(room, 'saved');
    } catch (error) {
      if (latest.current.get(room) === next) setSaveState(room, error as Error);
    }
  };

  const scheduleSave = (room: number, next: RoomStatus) => {
    window.clearTimeout(timers.current.get(room));
    latest.current.set(room, next);
    setSaveState(room, 'waiting');
    timers.current.set(
      room,
      window.setTimeout(() => save(room, next), AUTO_SAVE_DELAY),
    );
  };

  const resumeDrafts = useRef(() => {
    Object.entries(drafts).forEach(([room, next]) => scheduleSave(Number(room), next));
  });

  useEffect(() => {
    const pending = timers.current;
    resumeDrafts.current();
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const changeCheck = (
    room: number,
    idx: number,
    alpha: string,
    checked: boolean,
  ) => {
    if (!isLoaded) return;

    const key = alpha as keyof RoomStatus;
    const next = {
      ...status,
      [key]: status[key].map((value, i) => (i === idx ? checked : value)),
    };
    updateDraft(room, next);
    scheduleSave(room, next);
  };

  const handleRetry = () => {
    if (draft) scheduleSave(currentRoom, draft);
    else refetch();
  };

  const showZoneCheck = ZONE_CHECK_DAYS.includes(new Date().getDay());

  const moveRoom = (nextIdx: number, step: 1 | -1) => {
    const move = () => setCurrentRoomIdx(nextIdx);

    if (!document.startViewTransition) {
      move();
      return;
    }

    document.documentElement.dataset.swipe = step > 0 ? 'next' : 'prev';
    document.startViewTransition(() => flushSync(move));
  };

  const swipeHandlers = useHorizontalSwipe((step) => {
    const roomCount = floorRooms.length;
    if (roomCount) moveRoom((roomIdx + step + roomCount) % roomCount, step);
  });

  const navigate = useNavigate();
  const { mutate: logout, isPending: isLoggingOut } = useLogout((error) => {
    clearTokens();
    navigate('/', {
      state: error ? { notice: '서버 로그아웃에 실패했습니다. 이 기기에서는 로그아웃되었습니다.' } : null,
    });
  });

  return (
    <PageBox>
      <TopBar>
        <LogoutButton type="button" disabled={isLoggingOut} onClick={() => logout()}>
          {isLoggingOut ? '로그아웃 중...' : '로그아웃'}
        </LogoutButton>
      </TopBar>
      <ScrollBox style={ScrollBoxStyle} {...swipeHandlers}>
        <StudentCheckBox
          status={status.A}
          alpha={"A"}
          name={students?.aName ?? ""}
          room={currentRoom}
          isLoading={isLoadingRooms || isLoadingCheck}
          changeCheck={changeCheck}
          showZoneCheck={showZoneCheck}
        />
        <StudentCheckBox
          status={status.B}
          alpha={"B"}
          name={students?.bName ?? ""}
          room={currentRoom}
          isLoading={isLoadingRooms || isLoadingCheck}
          changeCheck={changeCheck}
          showZoneCheck={showZoneCheck}
        />
      </ScrollBox>
      <SaveStatus
        role="status"
        $tone={errorMessage ? 'error' : saveState === 'saved' ? 'success' : 'muted'}
      >
        {errorMessage ? (
          <>
            {errorMessage}
            <RetryButton type="button" onClick={handleRetry}>
              다시 시도
            </RetryButton>
          </>
        ) : saveState === 'saved' ? (
          '✓ 자동 저장됐어요'
        ) : (
          saveState && '저장 중...'
        )}
      </SaveStatus>
      <Navbar floor={currentFloor} setFloor={setCurrentFloor} roomIdx={roomIdx} setRoomIdx={setCurrentRoomIdx} moveRoom={moveRoom} floorRooms={floorRooms} isLoading={isLoadingRooms}/>
    </PageBox>
  );
}

export default HomePage;
