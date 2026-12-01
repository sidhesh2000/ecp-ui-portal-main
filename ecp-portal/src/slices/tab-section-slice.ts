import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export interface Tab {
    id: string;
    title: string;
    path: string;
    closable: boolean;
}

interface TabState {
    openTabs: Tab[];
    activeTabId: string;
}

const initialState: TabState = {
    openTabs: [
        {
            id: "dashboard",
            title: "Dashboard",
            path: "/dashboard",
            closable: false,
        },
    ],
    activeTabId: "dashboard",
};

const tabSlice = createSlice({
    name: "tabs",
    initialState,
    reducers: {
        /** USE THIS ON PROJECT CHANGE */
        resetTabsToDashboard: () => ({
            openTabs: [
                {
                    id: "dashboard",
                    title: "Dashboard",
                    path: "/dashboard",
                    closable: false,
                },
            ],
            activeTabId: "dashboard",
        }),

        openTab: (state, action: PayloadAction<Tab>) => {
            const exists = state.openTabs.find(
                (tab) => tab.id === action.payload.id
            );

            if (!exists) {
                state.openTabs.push(action.payload);
            }

            state.activeTabId = action.payload.id;
        },

        closeTab: (state, action: PayloadAction<string>) => {
            state.openTabs = state.openTabs.filter(
                (tab) => tab.id !== action.payload
            );

            if (state.activeTabId === action.payload) {
                state.activeTabId = "dashboard";
            }
        },

        setActiveTab: (state, action: PayloadAction<string>) => {
            state.activeTabId = action.payload;
        },
    },
});

export const {
    resetTabsToDashboard,
    openTab,
    closeTab,
    setActiveTab,
} = tabSlice.actions;

export default tabSlice.reducer;