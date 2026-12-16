import { useState } from "react";
import { Title, Desc } from "../styles/PageHeader.style";
import RoomSearch from "../components/RoomSearch";
import CheckBox from "../components/CheckBox";
import { SkeletonItem } from "@repo/ui";
import { useCheckRoom } from "../queries/useCheckRoom";
import { useRoomCheck } from "../queries/useRoomCheck";
import { COMMON_ITEMS, IND_ITEMS } from "../constants/cleaning";
import { getErrorMessage } from "../utils/error";
import { toDateKey } from "../utils/date";
import type {
  RoomCheckRequest,
  RoomCheckResult,
} from "../types/Check.types";
import {
  DateNav,
  DateArrowButton,
  DateLabel,
  CheckSection,
  StudentColumn,
  StudentColumnTitle,
  SaveRow,
  SaveButton,
  SaveFeedback,
  GroupTitle,
} from "../styles/CheckManage.style";

const ITEM_GROUPS = [
  { key: "common", title: "공통 항목", items: COMMON_ITEMS },
  { key: "ind", title: "개인 항목", items: IND_ITEMS },
];
const STUDENTS = ["A", "B"];

function startOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function addDays(date: Date, amount: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

function formatDateLabel(date: Date, isToday: boolean) {
  const label = date.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  });
  return isToday ? `${label} · 오늘` : label;
}

function toItemKeys(result: RoomCheckResult) {
  const reasons = {
    "A-common": result.aNotpassReason,
    "A-ind": result.aIndNotpassReason,
    "B-common": result.bNotpassReason,
    "B-ind": result.bIndNotpassReason,
  };

  return new Set(
    Object.entries(reasons).flatMap(([alpha, reason]) =>
      reason
        .split("/")
        .filter(Boolean)
        .map((code) => `${alpha}-${Number(code) - 1}`),
    ),
  );
}

function CheckManage() {
  const today = startOfDay(new Date());

  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedRoom, setSelectedRoom] = useState(101);
  const [drafts, setDrafts] = useState<Record<string, Set<string>>>({});

  const {
    mutate: checkRoom,
    isPending,
    isSuccess,
    error: saveError,
    variables,
  } = useCheckRoom();

  const dateKey = toDateKey(selectedDate);
  const isToday = dateKey === toDateKey(today);
  const targetKey = `${dateKey}-${selectedRoom}`;

  const {
    data: savedResult,
    error: loadError,
    isSuccess: isLoaded,
    isLoading,
  } = useRoomCheck(selectedRoom, dateKey);

  const draft = drafts[targetKey];
  const checkedItems =
    draft ?? (savedResult ? toItemKeys(savedResult) : new Set<string>());
  const isDirty = draft !== undefined || savedResult === null;

  const isCurrentResult =
    variables?.roomNumber === selectedRoom && variables.body.date === dateKey;
  const errorMessage = getErrorMessage(
    (isCurrentResult ? saveError : null) ?? loadError,
  );

  const changeCheck = (
    _room: number,
    idx: number,
    alpha: string,
    status: boolean,
  ) => {
    if (!isLoaded) return;

    const next = new Set(checkedItems);
    const key = `${alpha}-${idx}`;
    if (status) {
      next.add(key);
    } else {
      next.delete(key);
    }
    setDrafts((prev) => ({ ...prev, [targetKey]: next }));
  };

  const getNotpassReason = (alpha: string, items: string[]) =>
    items
      .flatMap((_, idx) =>
        checkedItems.has(`${alpha}-${idx}`) ? [idx + 1] : [],
      )
      .join("/");

  const buildRequest = (): RoomCheckRequest => {
    const a = getNotpassReason("A-common", COMMON_ITEMS);
    const aInd = getNotpassReason("A-ind", IND_ITEMS);
    const b = getNotpassReason("B-common", COMMON_ITEMS);
    const bInd = getNotpassReason("B-ind", IND_ITEMS);

    return {
      date: dateKey,
      aPassed: a === "",
      aNotpassReason: a,
      aIndPassed: aInd === "",
      aIndNotpassReason: aInd,
      bPassed: b === "",
      bNotpassReason: b,
      bIndPassed: bInd === "",
      bIndNotpassReason: bInd,
    };
  };

  const handleSave = () => {
    if (!isDirty || isPending || !isLoaded) return;
    checkRoom(
      { roomNumber: selectedRoom, body: buildRequest() },
      {
        onSuccess: () =>
          setDrafts((prev) => {
            const next = { ...prev };
            delete next[targetKey];
            return next;
          }),
      },
    );
  };

  return (
    <>
      <Title>청소 관리</Title>
      <Desc>날짜와 호실을 선택해 A·B 학생 담당 항목을 수정하세요</Desc>

      <DateNav>
        <DateArrowButton
          aria-label="이전 날짜"
          onClick={() => setSelectedDate((d) => addDays(d, -1))}
        >
          ‹
        </DateArrowButton>

        <DateLabel $isToday={isToday}>
          {formatDateLabel(selectedDate, isToday)}
        </DateLabel>

        <DateArrowButton
          aria-label="다음 날짜"
          disabled={isToday}
          onClick={() => setSelectedDate((d) => addDays(d, 1))}
        >
          ›
        </DateArrowButton>
      </DateNav>

      <RoomSearch
        selectedRoom={selectedRoom}
        setSelectedRoom={setSelectedRoom}
      />

      <CheckSection>
        {STUDENTS.map((student) => (
          <StudentColumn key={student}>
            <StudentColumnTitle>{student} 학생 담당</StudentColumnTitle>
            {ITEM_GROUPS.map((group) => (
              <div key={group.key}>
                <GroupTitle>{group.title}</GroupTitle>
                {isLoading &&
                  group.items.map((text) => (
                    <SkeletonItem key={text} />
                  ))}
                {!isLoading && group.items.map((text, idx) => (
                  <CheckBox
                    key={text}
                    text={text}
                    idx={idx}
                    room={selectedRoom}
                    alpha={`${student}-${group.key}`}
                    status={checkedItems.has(`${student}-${group.key}-${idx}`)}
                    changeCheck={changeCheck}
                  />
                ))}
              </div>
            ))}
          </StudentColumn>
        ))}
      </CheckSection>

      <SaveRow>
        {errorMessage && <SaveFeedback>{errorMessage}</SaveFeedback>}
        {isCurrentResult && !isDirty && isSuccess && (
          <SaveFeedback $success>저장했습니다.</SaveFeedback>
        )}
        <SaveButton
          type="button"
          $dirty={isDirty && isLoaded}
          disabled={isPending || !isLoaded}
          onClick={handleSave}
        >
          {isPending ? "저장 중..." : isDirty || !isLoaded ? "저장" : "저장됨"}
        </SaveButton>
      </SaveRow>
    </>
  );
}

export default CheckManage;
