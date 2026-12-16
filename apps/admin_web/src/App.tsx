import { useLocation } from "react-router-dom";
import styled from "@emotion/styled";

import Sidebar from "./layout/SideBar";
import Router from "./router/Router";

import { GlobalStyle } from "./global/GlobalStyle";
import { isAuthenticated } from "./utils/auth";

export function App() {
  const { pathname } = useLocation();
  const isLoginPage = pathname === "/login" || !isAuthenticated();

  return (
    <>
      <GlobalStyle />
      {isLoginPage ? (
        <Router />
      ) : (
        <Layout>
          <Sidebar />
          <Main>
            <Router />
          </Main>
        </Layout>
      )}
    </>
  );
}

const Layout = styled.div`
  display: flex;
  min-height: 100svh;
`;

const Main = styled.main`
  flex: 1;
  padding: 32px;
  min-width: 0;
`;

export default App;
