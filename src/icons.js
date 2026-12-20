// Original 24 px line icons
const paths={
 chevron:'M6 9l6 6 6-6',
 search:'M17 10.5a6.8 6.8 0 1 0-13.6 0 6.8 6.8 0 1 0 13.6 0M15 15.5l5.5 5.5',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.6 1.6m12.4 12.4 1.6 1.6m0-15.6-1.6 1.6M5.8 18.2l-1.6 1.6',
 moon:'M20 15.7A9 9 0 0 1 8.3 4a9 9 0 1 0 11.7 11.7Z',
 sliders:'M3 6h3m4 0h11M3 18h3m4 0h11M3 12h11m4 0h3M10 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0m8 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0m-8 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 help:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M9.4 9a2.75 2.75 0 1 1 4.4 2.35Q12 12.3 12 14M12 17h.01',
 info:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M12 11v6M12 7h.01',
 orbit:'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M20 7q6 2-6 8T4 11',
 fly:'M3 10.5 21 3l-7 18-3.3-8.3L3 10.5Zm7.7 2.2L21 3',
 walk:'M15.6 4a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 0 1 3.6 0M7 13l1-4 4.5-1.7 3.2 4.7 3.3 1M12.5 7.3 11 14l4 3 1 5M10.6 15l-2 4-3 3',
 map:'M2 5.5 9 3l6 2.5L22 3v15.5L15 21l-6-2.5L2 21ZM9 3v15.5m6-13V21',
 expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 home:'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
 plus:'M12 4v16M4 12h16',minus:'M4 12h16',check:'M4 12l5 5L20 6',close:'M5 5l14 14M5 19 19 5',
 play:'M6 3l14 9-14 9Z',stop:'M5 5h14v14H5Z',link:'M9 15l6-6M8 10l-3 3a4.2 4.2 0 1 0 6 6l3-3m-4-8 3-3a4.2 4.2 0 0 1 6 6l-3 3',
 mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 3v6',
 building:'M2 9l10-6 10 6H2Zm3 3v6m5-6v6m4-6v6m5-6v6M2 21h20',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1Zm0 0v14',
 food:'M4 3v6a3 3 0 0 0 6 0V3M7 3v18M19 21V3q-5 4-4 11h4',
 bed:'M2 6v14m20-3H2m20 3v-7q0-3-3-3h-8v7M8 11a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 water:'M2 7q3-3 6 0t6 0 8 0M2 12q3-3 6 0t6 0 8 0M2 17q3-3 6 0t6 0 8 0',
 leaf:'M5 17Q1 7 12 6q5-1 8-3 1 19-13 16M3 22l12-11',
 ball:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M6 6l12 12m0-12L6 18M3 11q9 1 10 10M11 3q1 8 10 10',
 gate:'M2 21h20M4 21V7h3v14m10 0V7h3v14M3 7h5M16 7h5M5.5 4V2m13 2V2M7 10Q12 5 17 10M7 13Q12 8 17 13',
 bridge:'M2 9h20M2 17h3q7-13 14 0h3M6 5v4m12-4v4',
}
export const icon=key=>'<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="'+(['play','stop'].includes(key)?'currentColor':'none')+'" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>'
export const ico=k=>'<i>'+icon(k)+'</i>'
document.querySelectorAll('[data-ico]').forEach(i=>i.innerHTML=icon(i.dataset.ico))
