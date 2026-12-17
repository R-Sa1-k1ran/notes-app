// Holds read-only helper functions that pull data out of state(like notes matching the search)
// instead of filtering every state.notes.items - they all call one selctor like selectVisibleNotes and get the final list

import { createSelector } from "@reduxjs/toolkit";
// creates the memorized selector

//simple slectors
export const selectAllNotes = (s) => s.notes.items  
export const selectNotesStatus = (s) => s.notes.status;
export const selectNotesError = (s) => s.notes.error;
export const selectSearch = (s) => s.filters.search;
export const selectTag = (s) => s.filters.tag
//if state shape ever changes, fix it in one place instead of in every component

// select the shorted notes(pinned first then newest) - selectSortedNotes
// createSelector - two arguments - input selctors(all notes), result function
// purpose - computed only when notes change
export const selectSortedNotes = createSelector([selectAllNotes], (items) =>
    [...items].sort(
        // sort by two rules - pinned notes go first || newest first(if rule 1 is tie)
        (a, b)=> Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)) ||
            new Date(b.createdAt) - new Date(a.createdAt)
    )
)

//selectVisibleNotes
// selector depends on three inputs: sorted notes, search text and the tag. then function
//purpose - applies tag and search filters to the sorted list, the final list to display
export const selectVisibleNotes = createSelector(
    [selectSortedNotes, selectSearch, selectTag],
    (notes, search, tag)=>{
        // cleans the search text: removes spaces at the ends and lowercases it so the search isn't case sensitive
        const q = search.trim().toLowerCase();
        return notes.filter((n)=>{
            //check if the tag is all or matches the note's tag
            const matchesTag = tag === "all" || n.tag === tag
            // note matches the search text, note passed if any one of three things is true
            const matchesSearch = !q || n.title.toLowerCase().includes(q) || (n.body || "").toLowerCase().includes(q)
            return matchesSearch && matchesTag
        });
    }
)


/*
state.notes.items ──► selectAllNotes ──► selectSortedNotes ──┐
                                        (pinned first,       │
                                         then newest)        ├──► selectVisibleNotes ──► component
state.filters.search ──► selectSearch ───────────────────────┤     (filter by tag
state.filters.tag ─────► selectTag ──────────────────────────┘      and search)

*/
