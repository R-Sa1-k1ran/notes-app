// Holds shared actions used by more than one slice
// it is optional file, since every slice already generates its own actions

import { createAction } from "@reduxjs/toolkit";

// here type(string) is session/cleared
export const sessionCleared = createAction("session/cleared")