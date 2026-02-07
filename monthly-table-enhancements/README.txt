
Monthly Table Enhancements — Usage
=================================
Files:
- script.js : drop-in replacement for your current script.js (adds: monthly metric toggle, dense mode, percent color modes, and simplified monthly table rendering).
- style-additions.css : append this at the end of your existing style.css OR include as a separate <link> after style.css.

Steps:
1) Replace your script.js with this one.
2) Append style-additions.css to the end of style.css (or include via <link rel="stylesheet" href="style-additions.css"> after your main CSS).
3) Reload the page. In the Monthly section, you'll see metric toggle (unit/days/avg/%), dense mode switch, and cleaner headers.

Notes:
- No change needed in index.html.
- Settings (metric mode, dense mode, percent color mode) persist in localStorage.
