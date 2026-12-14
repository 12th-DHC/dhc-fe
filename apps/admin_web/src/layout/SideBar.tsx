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

  const { mutate: logout, isPending } = useLogout(() => {
    clearTokens();
    navigate("/login");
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
