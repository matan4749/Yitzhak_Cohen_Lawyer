# איציק כהן, עורך דין ונוטריון

האתר של עו"ד יצחק (איציק) כהן מחולון: מקרקעין, ירושה ומשפחה, חברות, נוטריון ותושבי חוץ.

**האתר:** https://www.itzikcohen.xyz

<img src="docs/screenshot-desktop.png" width="620" alt="האתר במחשב"> <img src="docs/screenshot-mobile.png" width="190" alt="האתר בטלפון">

## מה יש כאן

| קובץ | תפקיד |
|---|---|
| `cohen-card/index.html` | כל האתר: עיצוב, תוכן וקוד |
| `cohen-card/accessibility.html` | הצהרת הנגישות |
| `cohen-card/reviews.json` | הביקורות מגוגל. מתעדכן לבד, לא עורכים ידנית |
| `scripts/update-reviews.mjs` | מביא את הביקורות מגוגל |
| `.github/workflows/reviews.yml` | מריץ את העדכון פעמיים ביום |

HTML, CSS ו-JavaScript בלבד, בלי שרת ובלי שלב בנייה.

## עדכון הביקורות

1. מוציאים מפתח חדש ב-[SerpAPI](https://serpapi.com/manage-api-key).
2. ב-GitHub: **Settings > Secrets and variables > Actions > New repository secret**. השם: `SERPAPI_KEY`.
3. בלשונית **Actions** בוחרים "עדכון ביקורות מגוגל" ולוחצים **Run workflow** לבדיקה.

מכאן זה רץ לבד פעמיים ביום. אם יש תקלה, הביקורות הקיימות נשארות באתר ו-GitHub מדווח על הכישלון.

לא שומרים מפתחות או סיסמאות בקבצים, כי הריפו פתוח לכולם.
