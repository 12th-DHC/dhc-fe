import { Navigate, Route, Routes } from "react-router-dom";

import LoginPage from "../pages/Login";
import StatisticsPage from "../pages/Statistics";
import HomePage from "../pages/home";
import SettingPage from "../pages/Setting";

import ProtectedRoute from "./ProtectedRoute";

const Router = () => {
  return (
    <Routes>
      <Route path='/login' element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path='/statistics' element={<StatisticsPage />} />
        <Route path='/setting' element={<SettingPage />} />
        <Route path='/home' element={<HomePage />} />
        <Route path='/' element={<Navigate to='/home' replace />} />
      </Route>
      <Route path='*' element={<Navigate to='/home' replace />} />
    </Routes>
  );
}

export default Router;
