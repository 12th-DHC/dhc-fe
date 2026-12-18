import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import styled from "@emotion/styled";

import { getRoomCheck } from "../apis/check";
import { useLogout } from "../queries/useLogout";
import { useCheckRoom } from "../queries/useCheckRoom";
import { useRoomCheck } from "../queries/useRoomCheck";
import { useRoomStudents } from "../queries/useRoomStudents";
import { useHorizontalSwipe } from "../hooks/useHorizontalSwipe";
import { useOnline } from "../hooks/useOnline";

import { StudentCheckBox, Navbar } from "../components/index";
import NoticeModal, { ModalButton } from "../components/NoticeModal";

import { PageBox, ScrollBox } from "../styles/index";
import { getErrorMessage } from "../utils/error";
import { toCheckRequest, toRoomStatus, type RoomStatus } from "../utils/check";
import { toDateKey } from "../utils/date";
import { clearTokens } from "../utils/auth";
import { dismissSlowNetwork, getNetworkState, subscribeNetwork } from "../utils/network";

type Floor = 1 | 2 | 3 | 4 | 5;

type SaveState = "waiting" | "saving" | "saved" | Error;

type Draft = RoomStatus & { isPass?: boolean };

type Drafts = Record<string, Draft>;

const ZONE_CHECK_DAYS = [2, 5];

const ScrollBoxStyle = {
  marginTop: "10%",
  touchAction: "pan-y",
  userSelect: "none",
  viewTransitionName: "room",
} as const;

const DRAFTS_KEY = "pendingChecks";
const AUTO_SAVE_DELAY = 1000;

function loadDrafts(): Drafts {
  return JSON.parse(localStorage.getItem(DRAFTS_KEY) ?? "{}");
}

function toDraftKey(date: string, room: number) {
  return `${date}/${room}`;
}

function parseDraftKey(key: string) {
  const [date, room] = key.split("/");
  return { date, room: Number(room) };
}

function HomePage() {
  const today = toDateKey(new Date());

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isOnline = useOnline();
  const networkState = useSyncExternalStore(subscribeNetwork, getNetworkState);
  const {
    data: rooms,
    error: roomsError,
    isLoading: isLoadingRooms,
    refetch: refetchRooms,
  } = useRoomStudents();
  const { mutateAsync: checkRoom } = useCheckRoom();
  const { mutate: logout, isPending: isLoggingOut } = useLogout((error) => {
    clearTokens();
    navigate("/", {
      state: error ? { notice: "서버 로그아웃에 실패했습니다. 이 기기에서는 로그아웃되었습니다." } : null,
    });
  });

  const [currentFloor, setCurrentFloor] = useState<Floor>(2);
  const [currentRoomIdx, setCurrentRoomIdx] = useState(0);
  const [drafts, setDrafts] = useState(loadDrafts);
  const [saveStates, setSaveStates] = useState<Record<string, SaveState | undefined>>({});
  const [passedKey, setPassedKey] = useState<string | null>(null);
  const [checkedErrors, setCheckedErrors] = useState<Error[]>([]);

  const timers = useRef(new Map<string, number>());
  const latest = useRef(new Map<string, Draft>());

  const floorRooms = (rooms ?? [])
    .map((room) => room.roomNumber)
    .filter((roomNumber) => Math.floor(roomNumber / 100) === currentFloor);
  const roomIdx = Math.max(0, Math.min(currentRoomIdx, floorRooms.length - 1));
  const currentRoom = floorRooms[roomIdx] ?? 0;

  const {
    data: savedResult,
    error: loadError,
    isLoading: isLoadingCheck,
    refetch,
  } = useRoomCheck(currentRoom, today);

  const students = rooms?.find((room) => room.roomNumber === currentRoom);
  const currentKey = toDraftKey(today, currentRoom);
  const draft = drafts[currentKey];
  const isLoaded = savedResult !== undefined;
  const status = draft && !draft.isPass ? draft : toRoomStatus(savedResult ?? null);
  const saveState = saveStates[currentKey];
  const passedRoom =
    passedKey && saveStates[passedKey] === "saved" ? parseDraftKey(passedKey).room : null;
  const failedKeys = Object.keys(saveStates).filter(
    (key) => key !== currentKey && saveStates[key] instanceof Error,
  );
  const failedRooms = failedKeys.map((key) => `${parseDraftKey(key).room}호`).join(", ");
  const unsavedKeys = Object.keys(drafts).filter((key) => saveStates[key] instanceof Error);
  const unsavedErrors = unsavedKeys.map((key) => saveStates[key] as Error);
  const unsavedRooms = unsavedKeys.map((key) => `${parseDraftKey(key).room}호`).join(", ");
  const hasNewFailure = unsavedErrors.some((error) => !checkedErrors.includes(error));
  const showZoneCheck = ZONE_CHECK_DAYS.includes(new Date().getDay());
  const errorMessage = getErrorMessage(
    (saveState instanceof Error ? saveState : null) ?? loadError ?? roomsError,
  );

  const handleDraftChange = (key: string, next: Draft | null) => {
    setDrafts((prev) => {
      const updated = { ...prev };

      if (next) {
        updated[key] = next;
      } else {
        delete updated[key];
      }

      localStorage.setItem(DRAFTS_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const handleSaveStateChange = (key: string, state?: SaveState) => {
    setSaveStates((prev) => ({ ...prev, [key]: state }));
  };

  const handleSave = async (key: string, next: Draft) => {
    const { date, room } = parseDraftKey(key);
    handleSaveStateChange(key, "saving");

    try {
      if (next.isPass) {
        const result = await queryClient.fetchQuery({
          queryKey: ["roomCheck", room, date],
          queryFn: () => getRoomCheck(room, date),
          staleTime: 0,
        });
        if (latest.current.get(key) !== next) return;

        if (result !== null) {
          latest.current.delete(key);
          handleDraftChange(key, null);
          handleSaveStateChange(key);
          return;
        }
      }

      await checkRoom({ roomNumber: room, body: toCheckRequest(date, next) });
      if (latest.current.get(key) !== next) return;

      latest.current.delete(key);
      handleDraftChange(key, null);
      handleSaveStateChange(key, "saved");
    } catch (error) {
      if (latest.current.get(key) === next) handleSaveStateChange(key, error as Error);
    }
  };

  const handleSaveSchedule = (key: string, next: Draft) => {
    window.clearTimeout(timers.current.get(key));
    latest.current.set(key, next);
    handleSaveStateChange(key, "waiting");
    timers.current.set(
      key,
      window.setTimeout(() => handleSave(key, next), AUTO_SAVE_DELAY),
    );
  };

  const handleCheckChange = (room: number, idx: number, alpha: string, checked: boolean) => {
    if (!isLoaded) return;

    const student = alpha as keyof RoomStatus;
    const next = {
      ...status,
      [student]: status[student].map((value, i) => (i === idx ? checked : value)),
    };
    const key = toDraftKey(today, room);

    handleDraftChange(key, next);
    handleSaveSchedule(key, next);
  };

  const handleRoomPass = (key: string) => {
    const { date, room } = parseDraftKey(key);
    const hasRecord = Boolean(queryClient.getQueryData(["roomCheck", room, date]));
    if (latest.current.has(key) || hasRecord) return;

    const next = { ...toRoomStatus(null), isPass: true };
    setPassedKey(key);
    handleDraftChange(key, next);
    handleSaveSchedule(key, next);
  };

  const handleRetry = () => {
    if (draft) {
      handleSaveSchedule(currentKey, draft);
      return;
    }

    if (roomsError) {
      refetchRooms();
      return;
    }

    handleSaveStateChange(currentKey);
    refetch();
  };

  const handleRetryFailed = () => {
    failedKeys.forEach((key) => handleSaveSchedule(key, drafts[key]));
  };

  const handleRetryUnsaved = () => {
    unsavedKeys.forEach((key) => handleSaveSchedule(key, drafts[key]));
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

  const handleRoomLeave = () => {
    if (!currentRoom) return;

    setPassedKey(null);
    handleRoomPass(currentKey);
  };

  const handleRoomStep = (step: 1 | -1) => {
    const roomCount = floorRooms.length;
    if (!roomCount) return;

    handleRoomLeave();
    handleRoomMove((roomIdx + step + roomCount) % roomCount, step);
  };

  const handleRoomJump = (nextIdx: number, step: 1 | -1) => {
    handleRoomLeave();
    handleRoomMove(nextIdx, step);
  };

  const handleFloorChange = (floor: Floor) => {
    if (floor === currentFloor && roomIdx === 0) return;

    handleRoomLeave();
    setCurrentFloor(floor);
    setCurrentRoomIdx(0);
  };

  const handleAppHide = () => {
    const isLastRoom = roomIdx === floorRooms.length - 1;
    if (document.visibilityState !== "hidden" || !isLastRoom || savedResult !== null) return;

    flushSync(() => handleRoomPass(currentKey));
  };

  const swipeHandlers = useHorizontalSwipe(handleRoomStep);

  const resumeDrafts = useRef(() => {
    Object.entries(drafts).forEach(([key, next]) => handleSaveSchedule(key, next));
  });

  useEffect(() => {
    const pending = timers.current;
    resumeDrafts.current();
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);

  useEffect(() => {
    document.addEventListener("visibilitychange", handleAppHide);
    return () => document.removeEventListener("visibilitychange", handleAppHide);
  });

  const renderModal = () => {
    if (!isOnline) {
      return (
        <NoticeModal
          title="오프라인 상태예요"
          description="네트워크에 다시 연결되면 자동으로 닫혀요. 연결되기 전까지는 검사를 진행할 수 없어요."
        />
      );
    }

    if (hasNewFailure) {
      return (
        <NoticeModal
          title="저장에 실패했어요"
          description={`${unsavedRooms} 검사 결과를 저장하지 못했어요. 이 기기에 남아 있으니 다시 시도해주세요.`}
        >
          <ModalButton type="button" onClick={() => setCheckedErrors(unsavedErrors)}>
            닫기
          </ModalButton>
          <ModalButton type="button" $primary onClick={handleRetryUnsaved}>
            다시 시도
          </ModalButton>
        </NoticeModal>
      );
    }

    if (networkState !== "slow") return null;

    return (
      <NoticeModal
        title="인터넷 연결이 불안정해요"
        description="서버 응답이 늦어지고 있어요. 저장이 늦거나 실패할 수 있어요."
      >
        <ModalButton type="button" $primary onClick={dismissSlowNetwork}>
          확인
        </ModalButton>
      </NoticeModal>
    );
  };

  const renderSaveStatus = () => {
    if (errorMessage) {
      return (
        <>
          {errorMessage}
          <RetryButton type="button" onClick={handleRetry}>
            다시 시도
          </RetryButton>
        </>
      );
    }

    if (saveState) return saveState === "saved" ? "✓ 자동 저장됐어요" : "저장 중...";

    return passedRoom && `✓ ${passedRoom}호는 이상 없음으로 저장됐어요`;
  };

  return (
    <PageBox>
      {renderModal()}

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
      {failedRooms && (
        <FailedStatus role="alert">
          {failedRooms} 저장 실패
          <RetryButton type="button" onClick={handleRetryFailed}>
            다시 시도
          </RetryButton>
        </FailedStatus>
      )}
      <SaveStatus
        role="status"
        $tone={
          errorMessage
            ? "error"
            : saveState === "saved" || (!saveState && passedRoom)
              ? "success"
              : "muted"
        }
      >
        {renderSaveStatus()}
      </SaveStatus>
      <Navbar
        floor={currentFloor}
        changeFloor={handleFloorChange}
        roomIdx={roomIdx}
        moveRoom={handleRoomJump}
        stepRoom={handleRoomStep}
        floorRooms={floorRooms}
        isLoading={isLoadingRooms}
      />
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

const FailedStatus = styled.div`
  width: 100%;
  flex-shrink: 0;
  box-sizing: border-box;
  padding: 8px 14px;
  background: #fef2f2;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 700;
  color: #f84f4f;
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
