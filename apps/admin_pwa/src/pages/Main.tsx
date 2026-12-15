import { useEffect, useState } from 'react';
import styled from '@emotion/styled';
import { useNavigate } from 'react-router-dom';
import { StudentCheckBox, Navbar } from '../components/index';
import { PageBox, ScrollBox } from '../styles/index';
import { useLogout } from '../queries/useLogout';
import { clearTokens } from '../utils/auth';

type StatusTuple = [boolean, boolean, boolean, boolean, boolean, boolean];

const ScrollBoxStyle = {
  marginTop: "10%",
};

const TopBar = styled.div`
  width: 100%;
  flex-shrink: 0;
  box-sizing: border-box;
  padding: 8px 14px 0;
  display: flex;
  justify-content: flex-end;
`;

const LogoutButton = styled.button`
  border: none;
  background: none;
  color: #6b7280;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

const SaveActionBar = styled.div`
  width: 100%;
  flex-shrink: 0;
  box-sizing: border-box;
  padding: 9px 14px 8px;
  background-color: #ffffff;
  border-top: 1px solid #f1eff6;
  box-shadow: 0 -3px 8px rgba(17, 24, 39, 0.03);
  display: flex;
  justify-content: center;
`;

const SaveButtonBox = styled.div`
  width: 100%;
  max-width: 344px;
  display: flex;
  gap: 6px;
`;

const LoadButton = styled.button`
  flex: 1;
  height: 40px;
  border: none;
  border-radius: 13px;
  background-color: #f3f4f6;
  color: #6b7280;
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    color 0.15s ease,
    transform 0.12s ease;

  &:hover {
    background-color: #ededf0;
    color: #4b5563;
  }

  &:active {
    transform: scale(0.97);
  }
`;

const SaveButton = styled.button`
  flex: 1;
  height: 40px;
  border: none;
  border-radius: 13px;
  background-color: #7c3aed;
  color: #ffffff;
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(124, 58, 237, 0.18);
  transition:
    background-color 0.15s ease,
    box-shadow 0.15s ease,
    transform 0.12s ease;

  &:hover {
    background-color: #6d28d9;
    box-shadow: 0 6px 14px rgba(124, 58, 237, 0.24);
  }

  &:active {
    transform: scale(0.97);
  }

  &:disabled {
    background-color: #d8d2e8;
    color: #8f87a3;
    cursor: not-allowed;
    box-shadow: none;
    transform: none;
  }
`;

const RoomData = {
  1: [
    101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115,
    116, 117, 118, 119, 120, 121, 122, 123,
  ],
  2: [
    201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, 213, 214, 215,
    216, 217, 218, 219, 220, 221, 222, 223,
  ],
  3: [
    301, 302, 303, 304, 305, 306, 307, 308, 309, 310, 311, 312, 313, 314, 315,
    316, 317, 318, 319, 320, 321, 322, 323,
  ],
  4: [
    401, 402, 403, 404, 405, 406, 407, 408, 409, 410, 411, 412, 413, 414, 415,
    416, 417, 418, 419, 420, 421, 422, 423,
  ],
  5: [
    501, 502, 503, 504, 505, 506, 507, 508, 509, 510, 511, 512, 513, 514, 515,
    516, 517, 518, 519, 520, 521, 522, 523,
  ],
};

function setDailyStorage(key: string, value: Set<string>) {
  const date = new Date();
  date.setHours(24, 0, 0, 0);

  const data = JSON.stringify({
    value: [...value], // Set은 JSON에서 저장이 되지 않음, 배열로 저장
    expiresAt: date.getTime(),
  });

  localStorage.setItem(key, data);
}

function getDailyStorage(key: string): Set<string> | null {
  if (typeof window === 'undefined') return null;

  const stored = localStorage.getItem(key);

  if (!stored) return null;

  const data = JSON.parse(stored);

  if (Date.now() >= data.expiresAt) {
    localStorage.removeItem(key);
    return null;
  }

  return new Set(data.value);
}

const selectedBoxKey = "selectedData";

function HomePage() {
  const [isSaveDisabled, setIsSaveDisabled] = useState<boolean>(false);

  const [currentStatusA, setCurrentStatusA] = useState<StatusTuple>([false, false, false, false, false, false]);
  const [currentStatusB, setCurrentStatusB] = useState<StatusTuple>([false, false, false, false, false, false]);

  const [currentFloor, setCurrentFloor] = useState<keyof typeof RoomData>(2);
  const [currentRoomIdx, setCurrentRoomIdx] = useState<number>(0);

  const [selectedBox, setSelectedBox] = useState<Set<string>>(() => getDailyStorage(selectedBoxKey) ?? new Set());

  useEffect(() => {
    const a: StatusTuple = [false, false, false, false, false, false];
    const b: StatusTuple = [false, false, false, false, false, false];
    const currentRoom = RoomData[currentFloor][currentRoomIdx];

    for (let i = 0; i < 6; i++) {
      a[i] = selectedBox.has(`${currentRoom}-A-${i}`);
      b[i] = selectedBox.has(`${currentRoom}-B-${i}`);
    }

    setCurrentStatusA(a);
    setCurrentStatusB(b);
  }, [currentFloor, currentRoomIdx, selectedBox]);

  const changeCheck = (
    room: number,
    idx: number,
    alpha: string,
    status: boolean,
  ) => {
    setSelectedBox(prev => {
      const next = new Set(prev);
      const key = `${room}-${alpha}-${idx}`;

      if (status) {
        next.add(key);
      } else {
        next.delete(key);
      }

      setDailyStorage(selectedBoxKey, next);

      return next;
    });
    setIsSaveDisabled(false);
  };

  const navigate = useNavigate();
  const { mutate: logout, isPending: isLoggingOut } = useLogout((error) => {
    clearTokens();
    navigate('/', {
      state: error ? { notice: '서버 로그아웃에 실패했습니다. 이 기기에서는 로그아웃되었습니다.' } : null,
    });
  });

  const SaveBtnClick = () => {
    setIsSaveDisabled(true);
  };
  return (
    <PageBox>
      <TopBar>
        <LogoutButton type="button" disabled={isLoggingOut} onClick={() => logout()}>
          {isLoggingOut ? '로그아웃 중...' : '로그아웃'}
        </LogoutButton>
      </TopBar>
      <ScrollBox style={ScrollBoxStyle}>
        <StudentCheckBox
          status={currentStatusA}
          alpha={"A"}
          name={"장성주"}
          room={RoomData[currentFloor][currentRoomIdx]}
          changeCheck={changeCheck}
        />
        <StudentCheckBox
          status={currentStatusB}
          alpha={"B"}
          name={"장성주"}
          room={RoomData[currentFloor][currentRoomIdx]}
          changeCheck={changeCheck}
        />
      </ScrollBox>
      <SaveActionBar>
        <SaveButtonBox>
          <LoadButton type="button">
            불러오기
          </LoadButton>
          <SaveButton type="button" disabled={isSaveDisabled} onClick={SaveBtnClick}>
            저장
          </SaveButton>
        </SaveButtonBox>
      </SaveActionBar>
      <Navbar floor={currentFloor} setFloor={setCurrentFloor} roomIdx={currentRoomIdx} setRoomIdx={setCurrentRoomIdx} floorRooms={RoomData[currentFloor]}/>
    </PageBox>
  );
}

export default HomePage;
