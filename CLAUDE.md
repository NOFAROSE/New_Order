# המשרד של עוזי

משרד דיגיטלי לניהול כל התחומים של עוזי: ארון עם מדפים (תחומים) וקלסרים (נושאים), שולחן עבודה שעליו מונח כל מה שצריך תיוק, עוזר AI, ודף "שוטף" לפגישה השבועית עם שאול. עוזי מדבר עברית; כתוב לו בעברית פשוטה וקצרה.

## מה קיים

| רכיב | איפה |
|---|---|
| המשרד החי (דף עם מסד נתונים בענן) | https://claude.ai/artifact/3MZVPeNqFpw1cXRcybJnK7 , קוד המקור: `office.html` |
| תצוגה מקדימה ישנה (נתוני דמה בלבד) | `office-preview.html` , https://claude.ai/artifact/UHzwp5rCQURNtmJqtVWwWS |
| תוכנית הבנייה המלאה | `docs/office-plan.md` |
| תיקיות ב-Google Drive | "המשרד של עוזי": https://drive.google.com/drive/folders/16TW-W_rAChnBrTS7SZ5pMiSUw6mjg0Rb , בתוכה "00 נכנסים", תיקייה לכל מדף ותת־תיקייה לכל קלסר |
| משימה מתוזמנת בענן | "סריקת Drive למשרד של עוזי", כל שעה. מאנדקסת קבצים מתיקיות ה-Drive לקלסרים. נוצרה בלי חיבור Google Drive, וצריך להוסיף לה אותו ב-claude.ai |

`office.html` מתפרסם כ-claude.ai artifact. בעדכון הדף מפרסמים מחדש לאותה כתובת. הדף משתמש ביכולות `db` (חוקי גישה: קריאה וכתיבה רק לרמת admin ומעלה), `assets`, `sample` ו-`dictation`.

## מבנה הנתונים (מסד הנתונים של ה-artifact)

- `shelves/<id>`: {name, color, order, driveFolderId}
- `binders/<id>`: {shelfId, title, people[], order, driveFolderId}
- `updates/<id>`: {binderId, text, src, note, at, deskId?, original?}
- `tasks/<id>`: {binderId, text, due (YYYY-MM-DD או ריק), done, parentId (לתת־משימה), deskId?}
- `questions/<id>`: {binderId, text, done, deskId?}  (שאלות לשוטף עם שאול)
- `docs/<id>`: {binderId, name, url, at, src, assetId? | driveFileId?}
- `desk/<id>`: פריט על השולחן. kind "ask" = מחכה לתיוק {text, src, at, contact, sug[]}; kind "filed" = תויק אוטומטית ומחכה לסקירה {filedTo, reviewed, summary, taskCount}
- `meta/settings`: {meetingWeekday 0-6, meetingTime, lastMeeting}
- `meta/drive`: {rootId, inboxId, lastScan}

המדפים כרגע: כהן מחסני השוק, חף.0 מחסני השוק, משכן ובניין, העסק של נופר, הנכסים של עוזי, הנכסים של שאול. עוזי כבר הוסיף 14 קלסרים בעצמו.

## החלטות שעוזי קיבל

- טלפון סמסונג (אנדרואיד) עם המקליט המובנה. נשמר קובץ קול בלבד, וצריך לתמלל את כל השיחות.
- הקלטות השיחה יסתנכרנו ל-Google Drive.
- וואטסאפ: Claude בדפדפן קורא את WhatsApp Web במחשב השולחני, שדלוק תמיד. לקרוא את כל השיחות.
  סיכון ידוע: פתיחת שיחה מסמנת את ההודעות כנקראו, והודעות קוליות לא יתומללו בדרך הזו.
- הבוט מתייק לבד, ומציג על השולחן סקירה: מה תויק, איש הקשר ולאיזה קלסר.
- המחשב: Windows.

## מה נשאר לעשות, לפי הסדר

1. לחבר את המחשב: סריקת קבצי העבודה (שולחן העבודה, מסמכים, הורדות), מיון לתיקיות הקלסרים תחת "המשרד של עוזי", והתקנת Google Drive for desktop כדי שהתיקייה תסתנכרן. לפני הזזה או מחיקה של קבצים: להציג לעוזי את התוכנית ולקבל אישור.
2. לשייך תיקיות קיימות ב-Drive לקלסרים ("מתחם עשר דימונה - חומרים להפקה", "נופרוז - סרטוני הקמפיין", "NOFAROSE – הגשות מוצרים"). לשאול את עוזי לפני כן.
3. הקלטות שיחה: אפליקציית סנכרון בטלפון ל-Drive, שירות תמלול בעברית (לבחור בניסוי על 10 הקלטות אמיתיות), ותיוק אוטומטי לשולחן.
4. וואטסאפ: פיילוט של שבוע דרך WhatsApp Web.
5. אאוטלוק ויומן, וסיכום יומי בבוקר.

## עבודה עם git

- ענף העבודה: `claude/digital-task-management-system-vtn3de`
- לא לפתוח pull request בלי בקשה מפורשת.
