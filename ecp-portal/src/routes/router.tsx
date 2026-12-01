import { Route, Routes } from "react-router-dom";
import { lazy, Suspense } from "react";
//import Login from "../pages/login/login";
import Dashboard from "../pages/dashboard/dashboard";
import ErrorPage from "../pages/not-found-page/not-found-page";
import ProjectList from "../pages/identity/projects/list/projectList";
import ApiAccess from "../pages/identity/api-access/api-access";
import PublicRoute from "./publicRoute";
import MonitoringConsole from "../pages/monitoring/monitoring";
import UserListing from "../pages/identity/users/users-list";
import UsersDetails from "../pages/identity/users/users-details";
import GroupsList from "../pages/identity/groups/groupslist";
import GroupManagement from "../pages/identity/groups/groupsmanagement";

const Login = lazy(() => import("../pages/login/login"))

const ComputeApp = lazy(() => import("ecp-compute/app"));
const NetworkApp = lazy(() => import("ecp-network/app"));
const StorageApp = lazy(() => import("ecp-storage/app"));
const DatabaseApp = lazy(() => import("ecp-database/app"));
const AwxApp = lazy(() => import("ecp-awx/app"));
const DbDashboard = lazy(() => import("../pages/database/dashboarddb/dbDashboard"));

const Router = () => {
  return (
    <div className="router-container">
      {location.pathname != "/"}
      <Routes>
        <Route path="/" element={
          <PublicRoute>
            <Login />
          </PublicRoute>
          } />
        <Route path="/login" element={
          <PublicRoute>
            <Login />
          </PublicRoute>} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route
          path="/compute/*"
          element={
            <Suspense fallback={<div>Loading...</div>}>
              <ComputeApp />
            </Suspense>
          }
        />
        <Route
          path="/infra/*"
          element={
            <Suspense fallback={<div>Loading...</div>}>
              <ComputeApp />
            </Suspense>
          }
        />
        <Route
          path="/network/*"
          element={
            <Suspense fallback={<div>Loading...</div>}>
              <NetworkApp />
            </Suspense>
          }
        />
        <Route
          path="/storage/*"
          element={
            <Suspense fallback={<div>Loading...</div>}>
              <StorageApp />
            </Suspense>
          }
        />
        <Route
          path="/database/awx/*"
          element={
            <Suspense fallback={<div>Loading...</div>}>
              <AwxApp />
            </Suspense>
          }
        />
        <Route
          path="/iac/*"
          element={
            <Suspense fallback={<div>Loading...</div>}>
              <AwxApp />
            </Suspense>
          }
        />
        <Route
          path="/database/*"
          element={
            <Suspense fallback={<div>Loading...</div>}>
              <DatabaseApp />
            </Suspense>
          }
        />
        <Route
          path="/databases/*"
          element={
            <Suspense fallback={<div>Loading...</div>}>
              <DatabaseApp />
            </Suspense>
          }
        />
        <Route
          path="/database/overview/*"
          element={
            <Suspense fallback={<div>Loading...</div>}>
              <DbDashboard />
            </Suspense>
          }
        />
        <Route
          path="/database/overview/"
          element={
            <Suspense fallback={<div>Loading...</div>}>
              <DbDashboard />
            </Suspense>
          }
        />
        <Route
          path="/orchestration/*"
          element={
            <Suspense fallback={<div>Loading...</div>}>
              <NetworkApp />
            </Suspense>
          }
        />
        <Route
          path="/backups/*"
          element={
            <Suspense fallback={<div>Loading...</div>}>
              <StorageApp />
            </Suspense>
          }
        />
         <Route path='/identity/groups' element={<GroupsList/>} />
         <Route path='/identity/groups/:groupId/members' element={<GroupManagement />} />
         <Route path="/identity/projects" element={<ProjectList />} />
         <Route path="/identity/api-access" element={<ApiAccess />} />
         <Route path="/identity/users" element={<UserListing />} />
         <Route path="/identity/users/details/:id" element={<UsersDetails />} />
         <Route path="/monitoring/monitoring" element={<MonitoringConsole/>} />
        <Route path="*" element={<ErrorPage />} />
      </Routes>
    </div>
  );
};

export default Router;
