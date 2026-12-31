/* The tote giveaway: the bakery's poster says it starts Christmas Day 2026. Shown December 23 to 31 only. */
if(window.M){const d=M.iso(M.clock().d);document.querySelectorAll('[data-gift]').forEach(e=>e.hidden=d<'2026-12-23'||d>'2026-12-31')}
