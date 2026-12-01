// @ts-nocheck
import React from "react";
import { Route, Routes } from "react-router-dom";
import AwxOverview from "../pages/overview/AwxOverview";
import AwxInventoriesList from "../pages/inventories/AwxInventoriesList";
import AwxCreateInventory from "../pages/inventories/AwxCreateInventory";
import AwxInventoryDetails from "../pages/inventories/AwxInventoryDetails";
import AwxCredentialsList from "../pages/credentials/AwxCredentialsList";
import AwxCredentialDetails from "../pages/credentials/AwxCredentialDetails";
import AwxScmProjectsList from "../pages/scm-projects/AwxScmProjectsList";
import AwxScmProjectDetails from "../pages/scm-projects/AwxScmProjectDetails";
import AwxJobTemplatesList from "../pages/job-templates/AwxJobTemplatesList";
import AwxJobTemplateDetails from "../pages/job-templates/AwxJobTemplateDetails";
import AwxJobHistoryList from "../pages/job-history/AwxJobHistoryList";
import AwxJobHistoryDetails from "../pages/job-history/AwxJobHistoryDetails";

const Router = () => {
  return (
    <Routes>
      {/* Root IAC routes */}
      <Route path="/" element={<AwxOverview />} />
      <Route path="/overview" element={<AwxOverview />} />
      <Route path="/inventories" element={<AwxInventoriesList />} />
      <Route path="/inventories/create" element={<AwxCreateInventory />} />
      <Route path="/inventories/:id" element={<AwxInventoryDetails />} />
      <Route path="/credentials" element={<AwxCredentialsList />} />
      <Route path="/credentials/:id" element={<AwxCredentialDetails />} />
      <Route path="/scm-projects" element={<AwxScmProjectsList />} />
      <Route path="/scm-projects/:id" element={<AwxScmProjectDetails />} />
      <Route path="/job-templates" element={<AwxJobTemplatesList />} />
      <Route path="/job-templates/:id" element={<AwxJobTemplateDetails />} />
      <Route path="/job-history" element={<AwxJobHistoryList />} />
      <Route path="/job-history/:id" element={<AwxJobHistoryDetails />} />

    </Routes>
  );
};

export default Router;
