//combines all the slices into one store using the configureStore

import { configureStore } from "@reduxjs/toolkit";
import notesReducer from "./notesSlice"
import filtersReducer from "./filtersSlice"

export const store = configureStore({
    reducer:{
        notes: notesReducer,
        filters: filtersReducer,
    }
})