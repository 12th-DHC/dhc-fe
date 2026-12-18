import { useNavigate, NavLink } from "react-router-dom";
import styled from "@emotion/styled";

import { useLogout } from "../queries/useLogout";

import { NAV_ITEMS } from "../constants/NAV_ITEMS";
import { clearTokens } from "../utils/auth";

function Sidebar() {
  const navigate = useNavigate();

  const { mutate: logout, isPending } = useLogout((error) => {
    clearTokens();
    navigate("/login", {
      state: error ? { notice: "서버 로그아웃에 실패했습니다. 이 기기에서는 로그아웃되었습니다." } : null,
    });
  });

  return (
    <SidebarWrapper>
      {NAV_ITEMS.map(({ label, path }) => (
        <NavItem key={path} to={path} end={path === "/"}>
          {label}
        </NavItem>
      ))}
      <LogoutButton type="button" disabled={isPending} onClick={() => logout()}>
        {isPending ? "로그아웃 중..." : "로그아웃"}
      </LogoutButton>
    </SidebarWrapper>
  );
}

const SidebarWrapper = styled.aside`
  box-sizing: border-box;
  width: 220px;
  flex-shrink: 0;
  padding: 24px 16px;
  border-right: 1px solid var(--border);
  position: sticky;
  top: 0;
  height: 100svh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
`;

const NavItem = styled(NavLink)`
  display: block;
  padding: 10px 16px;
  margin-bottom: 4px;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 400;
  color: #374151;
  text-decoration: none;

  &:hover {
    background: #f9fafb;
  }

  &.active {
    font-weight: 700;
    color: #9333ea;
    background: #f3e8ff;
  }
`;

const LogoutButton = styled.button`
  align-self: flex-start;
  margin-top: auto;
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

export default Sidebar;
