import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useNavigate } from "react-router-dom";
import styled from "@emotion/styled";

import { useLogout } from "../queries/useLogout";
import { useCheckRoom } from "../queries/useCheckRoom";
import { useRoomCheck } from "../queries/useRoomCheck";
import { useRoomStudents } from "../queries/useRoomStudents";
import { useHorizontalSwipe } from "../hooks/useHorizontalSwipe";

import { StudentCheckBox, Navbar } from "../components/index";

import { PageBox, ScrollBox } from "../styles/index";
import { getErrorMessage } from "../utils/error";
import { toCheckRequest, toRoomStatus, type RoomStatus } from "../utils/check";
import { toDateKey } from "../utils/date";
import { clearTokens } from "../utils/auth";

type Floor = 1 | 2 | 3 | 4 | 5;

type SaveState = "waiting" | "saving" | "saved" | Error;

const ZONE_CHECK_DAYS = [2, 5];

const ScrollBoxStyle = {
  marginTop: "10%",
  touchAction: "pan-y",
  userSelect: "none",
  viewTransitionName: "room",
} as const;

const DRAFTS_KEY = "checkDrafts";
const AUTO_SAVE_DELAY = 1000;

function loadDrafts(date: string): Record<number, RoomStatus> {
  const stored = localStorage.getItem(DRAFTS_KEY);
  if (!stored) return {};

  const data = JSON.parse(stored);
  return data.date === date ? data.drafts : {};
}

function HomePage() {
  const today = toDateKey(new Date());

  const navigate = useNavigate();
  const { data: rooms, error: roomsError, isLoading: isLoadingRooms } = useRoomStudents();
  const { mutateAsync: checkRoom } = useCheckRoom();
  const { mutate: logout, isPending: isLoggingOut } = useLogout((error) => {
    clearTokens();
    navigate("/", {
      state: error ? { notice: "서버 로그아웃에 실패했습니다. 이 기기에서는 로그아웃되었습니다." } : null,
    });
  });

  const [currentFloor, setCurrentFloor] = useState<Floor>(2);
  const [currentRoomIdx, setCurrentRoomIdx] = useState(0);
  const [drafts, setDrafts] = useState(() => loadDrafts(today));
  const [saveStates, setSaveStates] = useState<Record<number, SaveState>>({});

  const timers = useRef(new Map<number, number>());
  const latest = useRef(new Map<number, RoomStatus>());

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

  const students = rooms?.find((room) => room.roomNumber === currentRoom);
  const draft = drafts[currentRoom];
  const status = draft ?? toRoomStatus(savedResult ?? null);
  const saveState = saveStates[currentRoom];
  const showZoneCheck = ZONE_CHECK_DAYS.includes(new Date().getDay());
  const errorMessage = getErrorMessage(
    (saveState instanceof Error ? saveState : null) ?? loadError ?? roomsError,
  );

  const handleDraftChange = (room: number, next: RoomStatus | null) => {
    setDrafts((prev) => {
      const updated = { ...prev };

      if (next) {
        updated[room] = next;
      } else {
        delete updated[room];
      }

      localStorage.setItem(DRAFTS_KEY, JSON.stringify({ date: today, drafts: updated }));
      return updated;
    });
  };

  const handleSaveStateChange = (room: number, state: SaveState) => {
    setSaveStates((prev) => ({ ...prev, [room]: state }));
  };

  const handleSave = async (room: number, next: RoomStatus) => {
    handleSaveStateChange(room, "saving");

    try {
      await checkRoom({ roomNumber: room, body: toCheckRequest(today, next) });
      if (latest.current.get(room) !== next) return;

      latest.current.delete(room);
      handleDraftChange(room, null);
      handleSaveStateChange(room, "saved");
    } catch (error) {
      if (latest.current.get(room) === next) handleSaveStateChange(room, error as Error);
    }
  };

  const handleSaveSchedule = (room: number, next: RoomStatus) => {
    window.clearTimeout(timers.current.get(room));
    latest.current.set(room, next);
    handleSaveStateChange(room, "waiting");
    timers.current.set(
      room,
      window.setTimeout(() => handleSave(room, next), AUTO_SAVE_DELAY),
    );
  };

  const handleCheckChange = (room: number, idx: number, alpha: string, checked: boolean) => {
    if (!isLoaded) return;

    const key = alpha as keyof RoomStatus;
    const next = {
      ...status,
      [key]: status[key].map((value, i) => (i === idx ? checked : value)),
    };

    handleDraftChange(room, next);
    handleSaveSchedule(room, next);
  };

  const handleRetry = () => {
    if (draft) handleSaveSchedule(currentRoom, draft);
    else refetch();
  };

  const handleRoomMove = (nextIdx: number, step: 1 | -1) => {
    const move = () => setCurrentRoomIdx(nextIdx);

    if (!document.startViewTransition) {
      move();
      return;
    }

    document.documentElement.dataset.swipe = step > 0 ? "next" : "prev";
    document.startViewTransition(() => flushSync(move));
  };

  const swipeHandlers = useHorizontalSwipe((step) => {
    const roomCount = floorRooms.length;
    if (roomCount) handleRoomMove((roomIdx + step + roomCount) % roomCount, step);
  });

  const resumeDrafts = useRef(() => {
    Object.entries(drafts).forEach(([room, next]) => handleSaveSchedule(Number(room), next));
  });

  useEffect(() => {
    const pending = timers.current;
    resumeDrafts.current();
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);

  return (
    <PageBox>
      <TopBar>
        <LogoutButton type="button" disabled={isLoggingOut} onClick={() => logout()}>
          {isLoggingOut ? "로그아웃 중..." : "로그아웃"}
        </LogoutButton>
      </TopBar>
      <ScrollBox style={ScrollBoxStyle} {...swipeHandlers}>
        <StudentCheckBox
          status={status.A}
          alpha={"A"}
          name={students?.aName ?? ""}
          room={currentRoom}
          isLoading={isLoadingRooms || isLoadingCheck}
          changeCheck={handleCheckChange}
          showZoneCheck={showZoneCheck}
        />
        <StudentCheckBox
          status={status.B}
          alpha={"B"}
          name={students?.bName ?? ""}
          room={currentRoom}
          isLoading={isLoadingRooms || isLoadingCheck}
          changeCheck={handleCheckChange}
          showZoneCheck={showZoneCheck}
        />
      </ScrollBox>
      <SaveStatus
        role="status"
        $tone={errorMessage ? "error" : saveState === "saved" ? "success" : "muted"}
      >
        {errorMessage ? (
          <>
            {errorMessage}
            <RetryButton type="button" onClick={handleRetry}>
              다시 시도
            </RetryButton>
          </>
        ) : saveState === "saved" ? (
          "✓ 자동 저장됐어요"
        ) : (
          saveState && "저장 중..."
        )}
      </SaveStatus>
      <Navbar floor={currentFloor} setFloor={setCurrentFloor} roomIdx={roomIdx} setRoomIdx={setCurrentRoomIdx} moveRoom={handleRoomMove} floorRooms={floorRooms} isLoading={isLoadingRooms}/>
    </PageBox>
  );
}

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

const SaveStatus = styled.div<{ $tone: "muted" | "success" | "error" }>`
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
    $tone === "success" ? "#16a34a" : $tone === "error" ? "#f84f4f" : "#8f87a3"};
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

export default HomePage;
