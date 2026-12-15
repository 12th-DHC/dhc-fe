import { useNavigate } from "react-router-dom";
import {
  SidebarWrapper,
  NavItem,
  LogoutButton,
} from "../styles/SideBar.style";
import { NAV_ITEMS } from "../constants/NAV_ITEMS";
import { clearTokens } from "../utils/auth";
import { useLogout } from "../queries/useLogout";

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

export default Sidebar;
