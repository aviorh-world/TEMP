'use strict';
/* 📖 סיפורים – שלושה סיפורים מקוריים. כל עמוד הוא ציור מלא ומונפש על כל המסך (קנבס),
   עם קריינות. בנקודות הבחירה הקריינית מקריאה גם את האפשרויות. */
const STORY = (() => {
  // כל עמוד: [סצנה, משפט, המשך] – המשך = מספר העמוד הבא (0 = הסוף), או בחירות [[סמל, תווית, עמוד]]
  const STORIES = [
    { id: 'duck', name: 'נוני והברווזון', e: '🐥', P: {
      1: ['park', 'נוני יצאה לטייל בפארק ביום שמש יפה.', 2],
      2: ['hear', 'פתאום היא שמעה קול קטן: קוואק, קוואק!', 3],
      3: ['sad', 'זה היה ברווזון קטן שאיבד את אמא שלו. הוא היה עצוב מאוד.', 4],
      4: ['think', 'מה נוני תעשה?', [['🤗', 'לחבק אותו', 5], ['🍪', 'לתת לו עוגייה', 6]]],
      5: ['hug', 'נוני חיבקה את הברווזון, והוא הרגיש קצת יותר טוב.', 7],
      6: ['cookie', 'נוני חילקה איתו את העוגייה שלה. איזה שיתוף!', 7],
      7: ['cross', 'בואו נחפש את אמא ברווזה! לאן נלך?', [['🌊', 'לאגם', 8], ['🌲', 'ליער', 9]]],
      8: ['lake', 'באגם הם פגשו דג חביב. הדג אמר: ראיתי ברווזה גדולה ליד הגשר!', 10],
      9: ['forest', 'ביער הם פגשו ינשוף חכם. הינשוף אמר: אמא ברווזה מחפשת ליד הגשר!', 10],
      10: ['bridge', 'הם הלכו יחד לגשר, ושם חיכתה אמא ברווזה!', 11],
      11: ['reunite', 'אמא ברווזה שמחה מאוד ואמרה: תודה רבה נוני, עשית מעשה טוב!', 12],
      12: ['end', 'נוני הרגישה שמחה בלב. כשעוזרים לאחרים, גם לנו טוב. הסוף.', 0]
    } },
    { id: 'bday', name: 'יום ההולדת של דובי', e: '🎂', P: {
      1: ['bhome', 'היום יום ההולדת של דובי, ונוני רוצה להכין לו הפתעה.', 2],
      2: ['bthink', 'מה נוני תכין לדובי?', [['🎂', 'עוגה', 3], ['🎨', 'ציור', 4]]],
      3: ['bcake', 'נוני אפתה עוגת שוקולד עם נרות צבעוניים.', 5],
      4: ['bdraw', 'נוני ציירה לדובי ציור גדול עם קשת ולבבות.', 5],
      5: ['brain', 'נוני יצאה לבית של דובי, אבל התחיל לרדת גשם!', 6],
      6: ['brainq', 'מה נוני תעשה?', [['☂️', 'לפתוח מטרייה', 7], ['🌳', 'לחכות מתחת לעץ', 8]]],
      7: ['bumbrella', 'נוני פתחה מטרייה צבעונית והמשיכה ללכת בשמחה.', 9],
      8: ['bshelter', 'נוני חיכתה מתחת לעץ עד שהגשם נגמר, ובשמיים הופיעה קשת!', 9],
      9: ['bparty', 'נוני הגיעה לדובי וקראה: הפתעה! יום הולדת שמח!', 10],
      10: ['bend', 'דובי שמח כל כך וחיבק את נוני. החברים רקדו יחד כל הערב. הסוף.', 0]
    } },
    { id: 'star', name: 'הכוכב הקטן שנפל', e: '⭐', P: {
      1: ['snight', 'בלילה, נוני הסתכלה מהחלון על השמיים.', 2],
      2: ['sfall', 'פתאום כוכב קטן נפל מהשמיים לתוך הגינה!', 3],
      3: ['ssad', 'הכוכב היה עצוב ואמר: אני רוצה לחזור הביתה, לשמיים.', 4],
      4: ['sthink', 'איך נוני תעזור לו?', [['🎈', 'עם בלונים', 5], ['🪜', 'עם סולם', 6]]],
      5: ['sballoons', 'נוני קשרה לכוכב בלונים, והוא התחיל לעוף למעלה.', 7],
      6: ['sladder', 'נוני הביאה סולם ארוך, ועלתה איתו גבוה גבוה.', 7],
      7: ['smoon', 'הירח חייך ואמר: תודה שהחזרת לנו את הכוכב!', 8],
      8: ['send', 'הכוכב חזר למקום שלו ונצץ חזק מכולם. לילה טוב, נוני. הסוף.', 0]
    } },
    { id: 'moon', pack: 'stories-more', name: 'פיקניק על הירח', e: '🌙', P: {
      1: ['moon1', 'נוני ראתה ירח גדול וחייכה.', 2],
      2: ['moon2', 'היא ארזה סל עם עוגיות ומיץ.', 3],
      3: ['moonq', 'איך נגיע לירח?', [['🎈', 'עם בלונים', 4], ['🚀', 'עם טיל', 5]]],
      4: ['moonb', 'הבלונים הרימו את נוני לאט לאט אל הירח.', 6],
      5: ['moonr', 'הטיל עשה וווש, ונוני צחקה כל הדרך.', 6],
      6: ['moonp', 'על הירח הן פרשו שמיכה ואכלו עוגיות.', 7],
      7: ['moone', 'הירח אמר לילה טוב. הסוף.', 0]
    } },
    { id: 'kitten', pack: 'stories-more', name: 'החתלתול בגשם', e: '🐱', P: {
      1: ['kit1', 'ירד גשם, וחתלתול קטן ישב מתחת לשיח.', 2],
      2: ['kitq', 'מה נוני תעשה?', [['☂️', 'לתת מטרייה', 3], ['🏠', 'להזמין הביתה', 4]]],
      3: ['kitu', 'נוני פתחה מטרייה גדולה מעל החתלתול.', 5],
      4: ['kith', 'נוני לקחה את החתלתול הביתה למגבת חמה.', 5],
      5: ['kite', 'החתלתול גרגר ואמר תודה. הסוף.', 0]
    } },
    { id: 'zoo', name: 'גן החיות', e: '🦁', P: {
      1: ['zoo1', 'נוני הלכה לגן החיות! היא שמחה מאוד.', 2],
      2: ['zoo2', 'פתאום היא שמעה בכי קטן: אוּ אוּ! זה היה קוף קטן שאיבד את אמא שלו.', 3],
      3: ['zoo3', 'הקוף הקטן היה עצוב. נוני אמרה: אל תדאג, נמצא את אמא!', 4],
      4: ['zooq1', 'את מי נבקש עזרה?', [['🦒', 'מהג׳ירפה', 5], ['🦜', 'מהתוכי', 6]]],
      5: ['zoo5', 'הג׳ירפה הסתכלה מלמעלה ואמרה: ראיתי קופה גדולה ליד העצים!', 7],
      6: ['zoo6', 'התוכי עף גבוה ואמר: אני רואה קופה ליד הבננות!', 7],
      7: ['zoo7', 'נוני והקוף הקטן הלכו לחפש. בדרך פגשו פיל גדול.', 8],
      8: ['zooq2', 'הפיל שאל: רוצים שאעזור?', [['🤗', 'כן בבקשה!', 9], ['🏃', 'נרוץ לבד!', 10]]],
      9: ['zoo9', 'הפיל הרים את הקוף הקטן על הגב שלו, וביחד חיפשו.', 11],
      10: ['zoo10', 'נוני והקוף רצו מהר בין העצים.', 11],
      11: ['zoo11', 'ושם, על העץ הגבוה, חיכתה אמא קוף! היא חיבקה את הקוף הקטן.', 12],
      12: ['zoo12', 'הקוף הקטן חייך ונתן לנוני בננה. כשעוזרים לחבר, כולם שמחים! הסוף.', 0]
    } },
    { id: 'train', name: 'הרכבת הקסומה', e: '🚂', P: {
      1: ['tr1', 'נוני מצאה רכבת קטנטנה וצבעונית בגינה.', 2],
      2: ['tr2', 'הרכבת צפצפה: טוּט טוּט! בואי לנסיעה קסומה!', 3],
      3: ['tr3', 'נוני עלתה על הרכבת והיא התחילה לנסוע. ווווש!', 4],
      4: ['tr4', 'הרכבת הגיעה לארץ מתוקה! הכל היה עשוי מממתקים!', 5],
      5: ['trq1', 'מה נוני רוצה לראות קודם?', [['🍭', 'יער הסוכריות', 6], ['🧁', 'הר העוגות', 7]]],
      6: ['tr6', 'ביער הסוכריות העצים היו מסוכר! נוני טעמה עלה ירוק - יאמי, תפוח!', 8],
      7: ['tr7', 'על הר העוגות הכל היה מקצפת! נוני החליקה על שוקולד. היה מצחיק!', 8],
      8: ['tr8', 'פתאום ענן גשם הופיע. אבל הטיפות היו מיץ!', 9],
      9: ['trq2', 'מה נוני רוצה לעשות?', [['💃', 'לרקוד בגשם', 10], ['☂️', 'לפתוח מטרייה', 11]]],
      10: ['tr10', 'נוני רקדה בגשם המתוק! כל טיפה הייתה בטעם אחר!', 12],
      11: ['tr11', 'נוני פתחה מטרייה מסוכריה, ושתתה את הטיפות!', 12],
      12: ['tr12', 'הרכבת צפצפה: הגיע הזמן לחזור! נוני נפנפה לשלום.', 13],
      13: ['tr13', 'נוני חזרה הביתה עם חיוך גדול. הרפתקאות קסומות מחכות בכל מקום! הסוף.', 0]
    } },
    { id: 'garden', name: 'הגינה של נוני', e: '🌻', P: {
      1: ['gdn1', 'נוני קיבלה שקית זרעים מסבתא. בואו נשתול!', 2],
      2: ['gdnq1', 'מה נוני רוצה לשתול?', [['🌻', 'חמניות', 3], ['🍅', 'עגבניות', 4]]],
      3: ['gdn3', 'נוני שתלה זרעי חמנייה באדמה הרכה.', 5],
      4: ['gdn4', 'נוני שתלה זרעי עגבנייה באדמה הרכה.', 5],
      5: ['gdn5', 'נוני השקתה את הזרעים בכל יום. שמש, מים, ואהבה!', 6],
      6: ['gdn6', 'עברו כמה ימים ולא קרה כלום. נוני הייתה קצת עצובה.', 7],
      7: ['gdnq2', 'מה נוני תעשה?', [['💧', 'להמשיך להשקות', 8], ['🎵', 'לשיר לזרעים', 9]]],
      8: ['gdn8', 'נוני המשיכה להשקות כל יום בסבלנות. בוקר אחד ראתה עלה ירוק קטן!', 10],
      9: ['gdn9', 'נוני שרה שיר יפה לזרעים. ופתאום בקע עלה קטן מהאדמה!', 10],
      10: ['gdn10', 'העלה גדל וגדל, ופרח יפהפה נפתח!', 11],
      11: ['gdn11', 'פרפר צבעוני בא לבקר בפרח. נוני חייכה.', 12],
      12: ['gdn12', 'סבתא אמרה: ראית? עם סבלנות ואהבה, הכל גדל! הסוף.', 0]
    } },
    { id: 'beach', name: 'כוכב הים', e: '🌊', P: {
      1: ['sea1', 'נוני הלכה לים! היא אהבה לשחק בחול ובגלים.', 2],
      2: ['sea2', 'על החוף, נוני מצאה כוכב ים קטן. הוא היה יבש ועצוב.', 3],
      3: ['sea3', 'כוכב הים אמר: אני רוצה לחזור למים! בבקשה עזרי לי!', 4],
      4: ['seaq1', 'איך נוני תעזור?', [['🪣', 'לשים בדלי עם מים', 5], ['🤲', 'לשאת בידיים', 6]]],
      5: ['sea5', 'נוני מילאה דלי במי ים ושמה בו את כוכב הים. הוא שמח!', 7],
      6: ['sea6', 'נוני הרימה את כוכב הים בעדינות בידיים שלה.', 7],
      7: ['sea7', 'נוני הלכה לכיוון הים. בדרך היא ראתה צדפה יפה.', 8],
      8: ['seaq2', 'מה נוני תעשה עם הצדפה?', [['👂', 'להקשיב לים', 9], ['🎁', 'לקחת מתנה', 10]]],
      9: ['sea9', 'נוני שמעה את הים בתוך הצדפה. קסם!', 11],
      10: ['sea10', 'נוני שמרה את הצדפה היפה בכיס.', 11],
      11: ['sea11', 'נוני הגיעה למים ושחררה את כוכב הים. הוא שחה בשמחה!', 12],
      12: ['sea12', 'כוכב הים נצנץ ואמר תודה! כשדואגים ליצורים קטנים, העולם נהיה יפה יותר. הסוף.', 0]
    } },
    { id: 'ant', name: 'נוני והנמלה', e: '🐜', P: {
      1: ['ant1', 'נוני יצאה לטייל בגינה וראתה נמלה קטנטנה שנושאת פירור גדול.', 2],
      2: ['ant2', 'הנמלה ניסתה לטפס על אבן גדולה, אבל הפירור נפל!', 3],
      3: ['ant3', 'הנמלה הייתה עצובה. היא צריכה להביא אוכל למשפחה שלה.', 4],
      4: ['antq1', 'איך נוני תעזור לנמלה?', [['🍃', 'לשים עלה כגשר', 5], ['🤲', 'להרים את הפירור', 6]]],
      5: ['ant5', 'נוני שמה עלה גדול על האבן. הנמלה עברה בקלות!', 7],
      6: ['ant6', 'נוני הרימה את הפירור בעדינות ושמה אותו מעבר לאבן.', 7],
      7: ['ant7', 'הנמלה המשיכה ללכת. פתאום התחיל לרדת גשם!', 8],
      8: ['antq2', 'מה נוני תעשה?', [['🍄', 'לתת פטריה כמטרייה', 9], ['🌿', 'לכופף עלה מעליה', 10]]],
      9: ['ant9', 'נוני מצאה פטרייה קטנה ושמה אותה מעל הנמלה. מטרייה מושלמת!', 11],
      10: ['ant10', 'נוני כופפה עלה ירוק מעל הנמלה. הגשם לא הגיע אליה!', 11],
      11: ['ant11', 'הנמלה הגיעה הביתה! כל משפחת הנמלים יצאה לקבל את פניה.', 12],
      12: ['ant12', 'הנמלים עשו מחול שמחה! גם ליצורים קטנטנים מגיע עזרה. הסוף.', 0]
    } },
    { id: 'colors', name: 'נוני בארץ הצבעים', e: '🎨', P: {
      1: ['col1', 'נוני נכנסה לארון הצבעים שלה. פתאום הצבעים התחילו לדבר!', 2],
      2: ['col2', 'אדום אמר: אני הצבע הכי חשוב! בלעדיי אין לבבות ותותים!', 3],
      3: ['col3', 'כחול אמר: לא נכון! אני הכי חשוב! בלעדיי אין שמיים וים!', 4],
      4: ['colq1', 'מה נוני תגיד לצבעים?', [['🤝', 'כולכם חשובים!', 5], ['🎨', 'בואו נערבב!', 6]]],
      5: ['col5', 'נוני אמרה: כל צבע מיוחד! בלי כולכם, העולם היה משעמם!', 7],
      6: ['col6', 'נוני ערבבה אדום וכחול ויצא סגול! וואו, צבע חדש!', 7],
      7: ['col7', 'הצבעים שמחו וביקשו לצייר יחד. אדום צייר פרח, כחול צייר שמיים.', 8],
      8: ['colq2', 'מה נוני רוצה לצייר?', [['🌈', 'קשת בענן', 9], ['🦋', 'פרפר צבעוני', 10]]],
      9: ['col9', 'כל הצבעים עבדו יחד וציירו קשת ענקית! היא הייתה הכי יפה בעולם!', 11],
      10: ['col10', 'כל צבע צייר חלק מהפרפר. הוא היה צבעוני ומדהים!', 11],
      11: ['col11', 'הצבעים חיבקו אחד את השני. ביחד הם יכולים לצייר הכל!', 12],
      12: ['col12', 'נוני חייכה. כשכולם עובדים יחד, קורה קסם! הסוף.', 0]
    } },
    { id: 'cloud', name: 'הענן שרצה לרקוד', e: '☁️', P: {
      1: ['cld1', 'בשמיים גר ענן קטן ולבן. הוא ראה ילדים רוקדים למטה.', 2],
      2: ['cld2', 'הענן אמר: גם אני רוצה לרקוד! אבל אין לי רגליים.', 3],
      3: ['cld3', 'הענן היה עצוב. נוני הסתכלה למעלה וראתה אותו.', 4],
      4: ['cldq1', 'מה נוני תגיד לענן?', [['🎵', 'תרקוד עם הרוח!', 5], ['🌧️', 'תרקוד עם הגשם!', 6]]],
      5: ['cld5', 'נוני אמרה: בוא רוח! הרוח נשבה והענן התחיל לרחף ולסובב!', 7],
      6: ['cld6', 'הענן הוריד טיפות גשם, והן רקדו על הרצפה! טיף טיף טיף!', 7],
      7: ['cld7', 'הענן שמח כל כך! הוא עשה צורות: לב, כוכב, ארנב!', 8],
      8: ['cldq2', 'איזו צורה הענן יעשה עכשיו?', [['🐘', 'פיל!', 9], ['🎂', 'עוגה!', 10]]],
      9: ['cld9', 'הענן הפך לצורת פיל עם חדק ארוך! כולם צחקו!', 11],
      10: ['cld10', 'הענן הפך לצורת עוגה עם נרות! הילדים מחאו כפיים!', 11],
      11: ['cld11', 'השמש יצאה והענן קיבל צבעים של קשת. הוא היה הכי יפה בשמיים!', 12],
      12: ['cld12', 'הענן הקטן למד: לא צריך רגליים כדי לרקוד. צריך רק שמחה! הסוף.', 0]
    } }
  ];
  const PICS = {
    moon1: ['🌙', '⭐'], moon2: ['🧺', '🍪'], moonq: ['🌙', '❓'], moonb: ['🎈', '🌙'], moonr: ['🚀', '🌙'], moonp: ['🍪', '🌙'], moone: ['🌙', '💤'],
    kit1: ['🌧️', '🐱'], kitq: ['🐱', '❓'], kitu: ['☂️', '🐱'], kith: ['🏠', '🐱'], kite: ['🐱', '💖'],
    zoo1: ['🦁', '🌳'], zoo2: ['🐒', '😢'], zoo3: ['🐒', '🤗'], zooq1: ['🐒', '❓'], zoo5: ['🦒', '👀'], zoo6: ['🦜', '🍌'], zoo7: ['🐘', '🐒'], zooq2: ['🐘', '❓'], zoo9: ['🐘', '🐒'], zoo10: ['🏃', '🐒'], zoo11: ['🐒', '💕'], zoo12: ['🐒', '🍌'],
    tr1: ['🚂', '🌸'], tr2: ['🚂', '✨'], tr3: ['🚂', '💨'], tr4: ['🍬', '🌈'], trq1: ['🍭', '❓'], tr6: ['🍭', '🌳'], tr7: ['🧁', '⛰️'], tr8: ['🌧️', '🧃'], trq2: ['🌧️', '❓'], tr10: ['💃', '🌧️'], tr11: ['☂️', '🍬'], tr12: ['🚂', '👋'], tr13: ['🏠', '😊'],
    gdn1: ['🌱', '👵'], gdnq1: ['🌱', '❓'], gdn3: ['🌻', '🌱'], gdn4: ['🍅', '🌱'], gdn5: ['💧', '☀️'], gdn6: ['😔', '🌱'], gdnq2: ['🌱', '❓'], gdn8: ['💧', '🌿'], gdn9: ['🎵', '🌿'], gdn10: ['🌸', '🌿'], gdn11: ['🦋', '🌸'], gdn12: ['👵', '🌻'],
    sea1: ['🏖️', '🌊'], sea2: ['⭐', '😢'], sea3: ['⭐', '🌊'], seaq1: ['⭐', '❓'], sea5: ['🪣', '⭐'], sea6: ['🤲', '⭐'], sea7: ['🐚', '🌊'], seaq2: ['🐚', '❓'], sea9: ['🐚', '👂'], sea10: ['🐚', '🎁'], sea11: ['⭐', '🌊'], sea12: ['⭐', '✨'],
    ant1: ['🐜', '🌿'], ant2: ['🐜', '🪨'], ant3: ['🐜', '😢'], antq1: ['🐜', '❓'], ant5: ['🍃', '🐜'], ant6: ['🤲', '🐜'], ant7: ['🌧️', '🐜'], antq2: ['🐜', '❓'], ant9: ['🍄', '🐜'], ant10: ['🌿', '🐜'], ant11: ['🐜', '🏠'], ant12: ['🐜', '💃'],
    col1: ['🎨', '✨'], col2: ['🔴', '❤️'], col3: ['🔵', '🌊'], colq1: ['🎨', '❓'], col5: ['🌈', '🤗'], col6: ['🟣', '✨'], col7: ['🎨', '🌸'], colq2: ['🎨', '❓'], col9: ['🌈', '☁️'], col10: ['🦋', '🎨'], col11: ['🎨', '💕'], col12: ['🌈', '✨'],
    cld1: ['☁️', '💃'], cld2: ['☁️', '😢'], cld3: ['☁️', '👀'], cldq1: ['☁️', '❓'], cld5: ['💨', '☁️'], cld6: ['🌧️', '💃'], cld7: ['☁️', '⭐'], cldq2: ['☁️', '❓'], cld9: ['☁️', '🐘'], cld10: ['☁️', '🎂'], cld11: ['🌈', '☁️'], cld12: ['☁️', '😊']
  };
  const lines = () => [...STORIES.flatMap(st => Object.values(st.P).flatMap(p => [p[1], ...(Array.isArray(p[2]) ? p[2].map(c => c[1]) : [])])),
    'או', 'בחרי סיפור', 'בואי נקרא סיפור!', 'עוד פעם את הסיפור?', ...STORIES.map(st => st.name)];
  return { STORIES, PICS, lines };
})();

/* ===== ציורים לסיפורים ===== */
const SD = {
  sky(c, W, H, top, bot) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, W, H); },
  sun(c, x, y, r, t) {
    [2.3, 1.65].forEach((k, i) => { c.fillStyle = `rgba(255,236,150,${.22 + i * .12})`; c.beginPath(); c.arc(x, y, r * (k + Math.sin(t * 1.2 + i) * .07), 0, 7); c.fill(); });
    const g = c.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); g.addColorStop(0, '#fffbe0'); g.addColorStop(.55, '#ffe06e'); g.addColorStop(1, '#ffbf34');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.fillStyle = '#7a4b00'; [-1, 1].forEach(k => { c.beginPath(); c.arc(x + k * r * .32, y - r * .1, r * .09, 0, 7); c.fill(); });
    c.strokeStyle = '#7a4b00'; c.lineWidth = r * .07; c.lineCap = 'round'; c.beginPath(); c.arc(x, y + r * .05, r * .38, .2 * Math.PI, .8 * Math.PI); c.stroke();
    c.fillStyle = 'rgba(255,120,120,.4)'; [-1, 1].forEach(k => { c.beginPath(); c.arc(x + k * r * .55, y + r * .18, r * .13, 0, 7); c.fill(); });
  },
  cloud(c, x, y, s, a = .95) { c.globalAlpha = a; Art.put(c, Scenes.SP.cloud(), x - s * 1.15, y - s * .7, s * 2.3, s * 1.15); c.globalAlpha = 1; },
  clouds(c, W, H, t) { for (let i = 0; i < 4; i++) { const x = ((i * W * .37 + t * 18 * (1 + i * .2)) % (W + 300)) - 150; SD.cloud(c, x, H * (.1 + (i % 2) * .1), W * (.07 + (i % 3) * .02)); } },
  hills(c, W, H, y0, col1, col2) {
    const soft = (y, col) => { const g = c.createLinearGradient(0, y, 0, H); g.addColorStop(0, Art.mix(col, '#ffffff', .22)); g.addColorStop(1, Art.mix(col, '#1f6a4a', .3)); return g; };
    c.fillStyle = soft(y0 - H * .05, col1); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 10) c.lineTo(x, y0 - Math.sin(x / W * 5 + 1) * H * .05); c.lineTo(W, H); c.fill();
    c.fillStyle = soft(y0 + H * .04, col2); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 10) c.lineTo(x, y0 + H * .07 - Math.sin(x / W * 3.4 + 2) * H * .03); c.lineTo(W, H); c.fill();
  },
  tree(c, x, y, s, t, ph = 0) { SD.plant(c, Scenes.SP.tree(ph % 2), x, y, s * 1.32, Math.sin(t * 1.2 + ph) * .018); },
  // ציור שעומד על הקרקע ומתנדנד מעט ברוח
  plant(c, sp, x, y, h, a = 0) { const w = h * sp.w / sp.h; c.save(); c.translate(x, y); c.rotate(a); Art.put(c, sp, -w / 2, -h * .96, w, h); c.restore(); },
  pine(c, x, y, s, t, ph = 0) { SD.plant(c, Scenes.SP.pine(), x, y, s * 1.3, Math.sin(t * 1.1 + ph) * .014); },
  flower(c, x, y, s, k, t, ph) { SD.plant(c, Scenes.SP.flower('PYWV'[k % 4]), x, y, s * 1.5, Math.sin(t * 1.8 + ph) * .12); },
  flowers(c, W, H, y, t) { for (let i = 0; i < 9; i++) SD.flower(c, W * (.05 + i * .11) + (i % 2) * 14, y + (i % 3) * H * .03, H * .05, i, t, i); },
  butterfly(c, x, y, s, t, col = '#ff70a6') {
    const f = Math.abs(Math.sin(t * 12)) * .8 + .2;
    c.fillStyle = col; [-1, 1].forEach(k => { c.beginPath(); c.ellipse(x + k * s * .35 * f, y - s * .1, s * .35 * f, s * .3, 0, 0, 7); c.ellipse(x + k * s * .25 * f, y + s * .22, s * .22 * f, s * .2, 0, 0, 7); c.fill(); });
    c.fillStyle = '#3b2f4a'; c.beginPath(); c.ellipse(x, y, s * .06, s * .3, 0, 0, 7); c.fill();
  },
  duck(c, x, y, s, t, { baby = true, mood = 'ok', dir = 1, bob = true } = {}) {
    const by = bob ? Math.sin(t * 4) * s * .03 : 0;
    c.save(); c.translate(x, y + by); c.scale(dir, 1);
    const body = baby ? '#ffd93d' : '#fffaf0', wing = baby ? '#f4c430' : '#e8e0d0';
    c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.ellipse(0, s * .02, s * .55, s * .1, 0, 0, 7); c.fill();
    c.fillStyle = '#ff9f1c'; [-1, 1].forEach(k => { c.beginPath(); c.ellipse(k * s * .18, -s * .02, s * .14, s * .06, 0, 0, 7); c.fill(); });
    c.fillStyle = SD.tone(c, -s * .05, -s * .32, s * .46, body); c.beginPath(); c.ellipse(-s * .05, -s * .32, s * .5, s * .32, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(-s * .5, -s * .4); c.lineTo(-s * .72, -s * .55); c.lineTo(-s * .5, -s * .22); c.fill();     // זנב
    c.fillStyle = wing; c.beginPath(); c.ellipse(-s * .12, -s * .32, s * .26, s * .16, -.3 + Math.sin(t * 6) * .08, 0, 7); c.fill();
    c.fillStyle = SD.tone(c, s * .28, -s * .72, s * .27, body); c.beginPath(); c.arc(s * .28, -s * .72, s * .27, 0, 7); c.fill();
    if (!baby) { c.fillStyle = '#7cc8ff'; c.beginPath(); c.arc(s * .2, -s * .95, s * .07, 0, 7); c.fill(); }   // סרט קטן לאמא
    c.fillStyle = '#ff9f1c'; c.beginPath(); c.ellipse(s * .56, -s * .66, s * .16, s * .07, .1, 0, 7); c.fill();
    if (mood === 'happy') { c.strokeStyle = '#3b2f4a'; c.lineWidth = s * .04; c.beginPath(); c.arc(s * .34, -s * .76, s * .06, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    else { c.fillStyle = '#3b2f4a'; c.beginPath(); c.arc(s * .35, -s * .77, s * .05, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(s * .37, -s * .79, s * .018, 0, 7); c.fill(); }
    if (mood === 'sad') { c.strokeStyle = '#3b2f4a'; c.lineWidth = s * .03; c.beginPath(); c.moveTo(s * .26, -s * .88); c.lineTo(s * .4, -s * .85); c.stroke();
      c.fillStyle = '#4cc9f0'; const dy = (t * 60) % (s * .5); c.beginPath(); c.ellipse(s * .38, -s * .68 + dy, s * .035, s * .055, 0, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(255,120,150,.45)'; c.beginPath(); c.arc(s * .24, -s * .64, s * .05, 0, 7); c.fill();
    c.restore();
  },
  heart(c, x, y, s, col = '#ff4d8d') { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + s * .35); c.bezierCurveTo(x - s * .6, y - s * .1, x - s * .3, y - s * .6, x, y - s * .25); c.bezierCurveTo(x + s * .3, y - s * .6, x + s * .6, y - s * .1, x, y + s * .35); c.fill(); },
  hearts(c, W, H, t, x0, y0) { for (let i = 0; i < 6; i++) { const p = (t * .5 + i / 6) % 1; SD.heart(c, x0 + Math.sin(p * 9 + i) * W * .05, y0 - p * H * .35, H * (.035 + i % 2 * .015), ['#ff4d8d', '#ff70a6', '#ff99c8'][i % 3]); } },
  bubble(c, x, y, txt, s) { txt = typeof I18n !== 'undefined' ? I18n.t(txt) : txt; c.font = `bold ${s}px "Varela Round", sans-serif`; const w = c.measureText(txt).width + s; c.fillStyle = '#fff'; c.beginPath(); rrect(c, x - w / 2, y - s, w, s * 1.6, s * .6); c.fill(); c.beginPath(); c.moveTo(x - s * .3, y + s * .55); c.lineTo(x, y + s * 1.1); c.lineTo(x + s * .3, y + s * .55); c.fill(); c.fillStyle = '#3b2f4a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y - s * .2); c.textBaseline = 'alphabetic'; },
  pond(c, x, y, w, h, t) {
    const pg = c.createLinearGradient(0, y - h, 0, y + h); pg.addColorStop(0, '#a5e6ff'); pg.addColorStop(1, '#2f9ad6'); c.fillStyle = pg; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { const r = ((t * 30 + i * 40) % 160); c.globalAlpha = 1 - r / 160; c.beginPath(); c.ellipse(x - w * .3 + i * w * .2, y, r * .6, r * .18, 0, 0, 7); c.stroke(); } c.globalAlpha = 1;
    c.strokeStyle = '#2a8f47'; c.lineWidth = 5; for (let i = 0; i < 6; i++) { const rx = x - w * .95 + i * 8; c.beginPath(); c.moveTo(rx, y + h * .2); c.quadraticCurveTo(rx - 6 + Math.sin(t * 2 + i) * 4, y - h * .5, rx + Math.sin(t * 2 + i) * 6, y - h * .9); c.stroke(); }
  },
  fish(c, x, y, s, a, col = '#ff8c42') {
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, s * .5, s * .28, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(-s * .4, 0); c.lineTo(-s * .75, -s * .25); c.lineTo(-s * .75, s * .25); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(s * .25, -s * .06, s * .09, 0, 7); c.fill(); c.fillStyle = '#3b2f4a'; c.beginPath(); c.arc(s * .27, -s * .06, s * .05, 0, 7); c.fill();
    c.strokeStyle = '#3b2f4a'; c.lineWidth = s * .03; c.beginPath(); c.arc(s * .3, s * .06, s * .07, .2, 2.4); c.stroke();
    c.restore();
  },
  owl(c, x, y, s, t) { SD.emo(c, '🦉', x, y + Math.sin(t * 2) * s * .02, s * 1.05); },
  // ציור מוכן (אותם ציורים כמו בשאר המשחקים)
  emo(c, e, x, y, z) { c.save(); c.font = `${z}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText(e, x, y); c.restore(); },
  // צבע עם אור למעלה וצל למטה, לגוף עגול
  tone(c, x, y, r, col) { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.15); g.addColorStop(0, Art.mix(col, '#ffffff', .5)); g.addColorStop(.5, col); g.addColorStop(1, Art.mix(col, '#6a2a5a', .26)); return g; },
  bridge(c, x, y, w, h) {
    c.strokeStyle = '#8b5a2b'; c.lineWidth = h * .18; c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x, y - h * 1.3, x + w / 2, y); c.stroke();
    c.lineWidth = h * .06; for (let i = 0; i <= 8; i++) { const k = i / 8, bx = x - w / 2 + w * k, byy = y - Math.sin(k * Math.PI) * h * .65; c.beginPath(); c.moveTo(bx, byy); c.lineTo(bx, byy - h * .5); c.stroke(); }
    c.beginPath(); c.moveTo(x - w / 2, y - h * .5); c.quadraticCurveTo(x, y - h * 1.8, x + w / 2, y - h * .5); c.stroke();
  },
  rainbow(c, x, y, r, a) { ['#ff4d4d', '#ff9f1c', '#ffd60a', '#2ec27e', '#3a86ff', '#9b5de5'].forEach((col, i) => { c.strokeStyle = col; c.globalAlpha = a; c.lineWidth = r * .06; c.beginPath(); c.arc(x, y, r - i * r * .06, Math.PI, 0); c.stroke(); }); c.globalAlpha = 1; },
  cookie(c, x, y, s) { SD.emo(c, '🍪', x, y, s * 2.1); },
  sign(c, x, y, s) {
    c.fillStyle = '#8b5a2b'; c.fillRect(x - s * .04, y - s, s * .08, s);
    [[-1, '#5bc0eb', 'אגם', -.85], [1, '#2a8f47', 'יער', -.62]].forEach(([d, col, txt, yy]) => {
      c.fillStyle = col; c.beginPath(); c.moveTo(x, y + yy * s - s * .09); c.lineTo(x + d * s * .42, y + yy * s - s * .09); c.lineTo(x + d * s * .52, y + yy * s); c.lineTo(x + d * s * .42, y + yy * s + s * .09); c.lineTo(x, y + yy * s + s * .09); c.fill();
      c.fillStyle = '#fff'; c.font = `bold ${s * .1}px "Varela Round", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(typeof I18n !== 'undefined' ? I18n.t(txt) : txt, x + d * s * .24, y + yy * s); c.textBaseline = 'alphabetic';
    });
  },
  // ===== תוספות לסיפורים נוספים =====
  qmarks(c, x, y, S, t) { c.font = `bold ${S * .09}px "Varela Round", sans-serif`; c.fillStyle = '#9b5de5'; c.textAlign = 'center'; for (let i = 0; i < 3; i++) c.fillText('?', x + (i - 1) * S * .08, y - ((t * 40 + i * 30) % 60)); },
  fireflies(c, W, H, t) { for (let i = 0; i < 8; i++) { c.fillStyle = `rgba(255,240,120,${.5 + Math.sin(t * 3 + i) * .4})`; c.beginPath(); c.arc(W * (.1 + i * .11) + Math.sin(t + i) * 20, H * (.5 + (i % 3) * .08) + Math.cos(t * 1.3 + i) * 15, 4, 0, 7); c.fill(); } },
  river(c, W, y, h, t) { const pg = c.createLinearGradient(0, y, 0, y + h); pg.addColorStop(0, '#a5e6ff'); pg.addColorStop(1, '#2f9ad6'); c.fillStyle = pg; c.fillRect(0, y, W, h); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; for (let i = 0; i < 8; i++) { const x = ((i * W / 7 + t * 40) % (W + 60)) - 30; c.beginPath(); c.arc(x, y + h / 2, 12, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } },
  confetti(c, W, H, t) { for (let i = 0; i < 14; i++) { const p = (t * .3 + i / 14) % 1; c.fillStyle = ['#ff4d8d', '#ffd23f', '#3a86ff', '#2ec27e'][i % 4]; c.save(); c.translate(W * ((i * 73) % 100) / 100, p * H); c.rotate(t * 3 + i); c.fillRect(-4, -6, 8, 12); c.restore(); } },
  house(c, x, y, s, night = false) { SD.plant(c, Scenes.SP.house(night), x, y + s * .02, s * 1.12); },
  balloon(c, x, y, s, col, t) {
    const sw = Math.sin(t * 1.5) * s * .2;
    c.strokeStyle = '#aaa'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + sw, y + s * 1.1); c.quadraticCurveTo(x + sw - s * .3, y + s * 1.8, x + sw, y + s * 2.6); c.stroke();
    c.fillStyle = SD.tone(c, x + sw, y, s, col); c.beginPath(); c.ellipse(x + sw, y, s * .8, s, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(x + sw - s * .3, y - s * .35, s * .15, s * .28, .4, 0, 7); c.fill();
  },
  cake(c, x, y, s, t) { SD.emo(c, '🎂', x, y - s * .95 + Math.sin(t * 3) * s * .02, s * 2.3); },
  easel(c, x, y, s, art = false) {
    c.strokeStyle = '#8b5a2b'; c.lineWidth = s * .04; c.beginPath(); c.moveTo(x - s * .35, y); c.lineTo(x, y - s * 1.1); c.lineTo(x + s * .35, y); c.moveTo(x, y - s * 1.1); c.lineTo(x, y); c.stroke();
    c.fillStyle = '#fff'; c.fillRect(x - s * .42, y - s * 1.0, s * .84, s * .62); c.strokeStyle = '#c9a27a'; c.lineWidth = s * .02; c.strokeRect(x - s * .42, y - s * 1.0, s * .84, s * .62);
    if (art) { SD.rainbow(c, x, y - s * .5, s * .32, 1); SD.heart(c, x - s * .2, y - s * .78, s * .12); SD.heart(c, x + s * .22, y - s * .8, s * .1, '#9b5de5'); }
  },
  kitchen(c, W, H) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#e2f6ee'); g.addColorStop(1, '#c4ebdd'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const k = Math.max(W / 1000, H / 900); Art.put(c, Scenes.SP.kitchen(), (W - 1000 * k) / 2, H - 900 * k, 1000 * k, 900 * k);
  },
  rain(c, W, H, t) { c.strokeStyle = 'rgba(80,140,220,.65)'; c.lineWidth = 2.5; for (let i = 0; i < 60; i++) { const x = (i * 97.3) % W, y = ((i * 53.1 + t * 520) % (H + 40)) - 20; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y + 16); c.stroke(); } },
  giftBox(c, x, y, s) { SD.emo(c, '🎁', x, y - s * .9, s * 2.5); },
  umbrella(c, x, y, s, t) { SD.emo(c, '☂️', x, y + s * .15 + Math.sin(t * 3) * s * .03, s * 2.2); },
  // דובי צעצוע כללי (דמות מקורית): פרווה חומה, בטן בהירה ופפיון כחול
  bear(c, x, y, s, t, { happy = false } = {}) {
    const by = Math.sin(t * 3) * s * .02;
    c.save(); c.translate(x, y + by);
    c.fillStyle = '#a0704a'; [-1, 1].forEach(k => { c.beginPath(); c.ellipse(k * s * .2, -s * .06, s * .14, s * .09, 0, 0, 7); c.fill(); });
    c.fillStyle = SD.tone(c, 0, -s * .35, s * .34, '#a0704a'); c.beginPath(); c.ellipse(0, -s * .35, s * .32, s * .34, 0, 0, 7); c.fill();
    c.fillStyle = '#e8c9a0'; c.beginPath(); c.ellipse(0, -s * .3, s * .2, s * .22, 0, 0, 7); c.fill();
    c.fillStyle = '#a0704a'; [-1, 1].forEach(k => { c.beginPath(); c.ellipse(k * s * .34, -s * .42 + Math.sin(t * 4 + k) * s * .03, s * .1, s * .16, k * .5, 0, 7); c.fill(); });
    c.fillStyle = '#a0704a'; [-1, 1].forEach(k => { c.beginPath(); c.arc(k * s * .22, -s * 1.02, s * .1, 0, 7); c.fill(); c.fillStyle = '#e8c9a0'; c.beginPath(); c.arc(k * s * .22, -s * 1.02, s * .05, 0, 7); c.fill(); c.fillStyle = '#a0704a'; });
    c.fillStyle = SD.tone(c, 0, -s * .8, s * .28, '#a0704a'); c.beginPath(); c.arc(0, -s * .8, s * .28, 0, 7); c.fill();
    c.fillStyle = '#e8c9a0'; c.beginPath(); c.ellipse(0, -s * .72, s * .13, s * .1, 0, 0, 7); c.fill();
    c.fillStyle = '#3b2a2a'; c.beginPath(); c.ellipse(0, -s * .76, s * .05, s * .035, 0, 0, 7); c.fill();
    if (happy) { c.strokeStyle = '#3b2a2a'; c.lineWidth = s * .025; [-1, 1].forEach(k => { c.beginPath(); c.arc(k * s * .1, -s * .86, s * .04, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }); }
    else { c.fillStyle = '#3b2a2a'; [-1, 1].forEach(k => { c.beginPath(); c.arc(k * s * .1, -s * .86, s * .03, 0, 7); c.fill(); }); }
    c.strokeStyle = '#3b2a2a'; c.lineWidth = s * .02; c.beginPath(); c.arc(0, -s * .7, s * .05, .2, Math.PI - .2); c.stroke();
    c.fillStyle = '#3a86ff'; c.beginPath(); c.moveTo(0, -s * .55); c.lineTo(-s * .1, -s * .6); c.lineTo(-s * .1, -s * .5); c.fill(); c.beginPath(); c.moveTo(0, -s * .55); c.lineTo(s * .1, -s * .6); c.lineTo(s * .1, -s * .5); c.fill();
    c.restore();
  },
  night(c, W, H, t) {
    SD.sky(c, W, H, '#14164a', '#3b3a8f');
    for (let i = 0; i < 50; i++) { const x = (i * 97.3) % W, y = (i * 61.7) % (H * .55), a = .4 + Math.sin(t * 2 + i) * .4; c.fillStyle = `rgba(255,255,220,${a})`; c.beginPath(); c.arc(x, y, 1.2 + (i % 3) * .7, 0, 7); c.fill(); }
  },
  moon(c, x, y, r, happy) {
    c.fillStyle = 'rgba(255,250,200,.15)'; c.beginPath(); c.arc(x, y, r * 1.6, 0, 7); c.fill();
    c.fillStyle = SD.tone(c, x, y, r, '#fff0b0'); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.fillStyle = 'rgba(200,190,140,.35)'; [[-.3, -.3, .15], [.35, .2, .12], [-.1, .4, .1]].forEach(([a, b, q]) => { c.beginPath(); c.arc(x + a * r, y + b * r, q * r, 0, 7); c.fill(); });
    if (happy) { c.strokeStyle = '#7a6a30'; c.lineWidth = r * .07; [-1, 1].forEach(k => { c.beginPath(); c.arc(x + k * r * .3, y - r * .1, r * .1, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }); c.beginPath(); c.arc(x, y + r * .1, r * .3, .2, Math.PI - .2); c.stroke(); }
  },
  starFace(c, x, y, r, t, mood = 'ok', shine = false) {
    if (shine) { c.fillStyle = 'rgba(255,240,150,.25)'; c.beginPath(); c.arc(x, y, r * 2.2 + Math.sin(t * 4) * r * .3, 0, 7); c.fill(); }
    c.fillStyle = SD.tone(c, x, y, r, '#ffd23c'); c.lineJoin = 'round'; c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .5 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath(); c.fill();
    c.fillStyle = '#5a4000';
    if (mood === 'happy') { c.strokeStyle = '#5a4000'; c.lineWidth = r * .08; [-1, 1].forEach(k => { c.beginPath(); c.arc(x + k * r * .2, y - r * .05, r * .08, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }); c.beginPath(); c.arc(x, y + r * .1, r * .18, .2, Math.PI - .2); c.stroke(); }
    else { [-1, 1].forEach(k => { c.beginPath(); c.arc(x + k * r * .2, y - r * .05, r * .07, 0, 7); c.fill(); });
      c.strokeStyle = '#5a4000'; c.lineWidth = r * .07; c.beginPath(); if (mood === 'sad') c.arc(x, y + r * .3, r * .15, Math.PI + .3, -.3); else c.arc(x, y + r * .08, r * .14, .2, Math.PI - .2); c.stroke();
      if (mood === 'sad') { c.fillStyle = '#4cc9f0'; c.beginPath(); c.ellipse(x + r * .22, y + r * .1 + (t * 20) % (r * .5), r * .05, r * .08, 0, 0, 7); c.fill(); } }
  },
  ladder(c, x, y, h) { c.strokeStyle = '#c98b55'; c.lineWidth = 6; [-1, 1].forEach(k => { c.beginPath(); c.moveTo(x + k * 22, y); c.lineTo(x + k * 22, y - h); c.stroke(); }); c.lineWidth = 5; for (let i = 1; i < h / 34; i++) { c.beginPath(); c.moveTo(x - 22, y - i * 34); c.lineTo(x + 22, y - i * 34); c.stroke(); } }
};

registerGame({
  id: 'story', name: 'סיפורים', emoji: '📖', color: '#9d8df1', say: 'בואי נקרא סיפור!',
  lines: STORY.lines,
  mount(root, s) {
    const { STORIES } = STORY;
    let story = null, page = 1, t = 0, pt = 0, W, H, DPR, c, cv, wrap;
    let viz = {}, covers = [], coverT = 0;
    const ease = (a, b, k) => a + (b - a) * (1 - Math.pow(1 - Math.min(1, k), 3));
    function rerollViz() {
      const bc = shuffle(['#ff70a6', '#9b5de5', '#4cc9f0', '#ffd60a', '#ff4d4d', '#2ec27e']);
      viz = { bc, fishCol: pick(['#ff8c42', '#4cc9f0', '#ff70a6', '#ffd60a']),
        birdY: rand(.12, .24), birdX: rand(.6, .85), ballCols: shuffle(['#ff70a6', '#ffd60a', '#4cc9f0', '#9b5de5', '#2ec27e', '#ff4d4d']),
        extraBug: pick(['🐞', '🦋', '🐝']), bugX: rand(.15, .4), bugY: rand(.2, .32) };
    }

    // ===== ציור סצנה לפי שם =====
    function drawScene(c, W, H, sc, t, pt) {
      const G = H * .52, S = Math.min(W, H);
      const pics = STORY.PICS && STORY.PICS[sc];
      if (pics) {
        const items = pics.filter(e => !'🌙🌧️🐱'.includes(e)), happy = !/q$|^kit1$/.test(sc), y0 = G + H * .24;
        if (sc.startsWith('moon')) {
          const up = ['moonp', 'moone'].includes(sc);
          SD.night(c, W, H, t);
          if (up) { const g = c.createLinearGradient(0, G, 0, H); g.addColorStop(0, '#fff6cf'); g.addColorStop(1, '#e3cd84'); c.fillStyle = g; c.beginPath(); c.ellipse(W / 2, G + H * .62, W * .95, H * .56, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(190,165,90,.35)'; [[.2, .3, .07], [.78, .34, .09], [.55, .42, .05]].forEach(([a, b, q]) => { c.beginPath(); c.ellipse(W * a, G + H * b, W * q, H * q * .35, 0, 0, 7); c.fill(); }); }
          else { SD.moon(c, W * .72, H * .22, S * .15, true); SD.hills(c, W, H, G + H * .05, '#3a6a5a', '#2d5648'); }
          const fly = ['moonb', 'moonr'].includes(sc), k = fly ? Math.min(1, pt / 4) : 0, nx = ease(W * .34, W * .56, k), ny = y0 - k * H * .3 + (fly ? Math.sin(t * 2) * 6 : 0);
          if (sc === 'moonr') { SD.emo(c, '🚀', nx, ny - S * .06, S * .42); drawNoni(c, nx - S * .02, ny - S * .02, S * .13, { t, happy: true }); }
          else {
            if (sc === 'moonb') ['#ff70a6', '#4cc9f0', '#ffd60a'].forEach((col, i) => { c.strokeStyle = '#ddd'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(nx, ny - S * .2); c.lineTo(nx + (i - 1) * S * .11, ny - S * .4); c.stroke(); SD.balloon(c, nx + (i - 1) * S * .11, ny - S * .44, S * .07, col, t + i); });
            drawNoni(c, nx, ny, S * .24, { t, happy });
            if (sc !== 'moonb') items.forEach((e, i) => SD.emo(c, e, W * .64 + i * S * .2, y0 - S * .1 + Math.sin(t * 2.2 + i) * 6, S * .2));
          }
        } else if (sc.startsWith('kit')) {
          const home = sc === 'kith' || sc === 'kite', dry = home || sc === 'kitu';
          if (home) { SD.sky(c, W, H, '#8fd3ff', '#e6f7ff'); SD.sun(c, W * .84, H * .16, S * .07, t); } else SD.sky(c, W, H, '#8fa3bd', '#d5dfea');
          SD.clouds(c, W, H, t); SD.hills(c, W, H, G, home ? '#9be15d' : '#7fb069', home ? '#7dd87a' : '#6a9f58');
          SD.house(c, W * .76, G + H * .16, S * (home ? .5 : .36)); SD.tree(c, W * .14, G + H * .1, S * .42, t, 1); SD.flowers(c, W, H, H * .95, t);
          drawNoni(c, W * .32, y0, S * .22, { t, happy });
          SD.emo(c, dry ? '🐱' : '😿', W * .6, y0 - S * .1 + Math.sin(t * (home ? 4 : 1.6)) * S * .012, S * .22);
          if (sc === 'kitu') SD.umbrella(c, W * .6, y0 - S * .34, S * .2, t);
          if (!home) SD.rain(c, W, H, t);
          if (sc === 'kitq') SD.qmarks(c, W * .32, y0 - S * .32, S, t);
          if (sc === 'kite') SD.hearts(c, W, H, t, W * .6, y0 - S * .2);
        } else {
          SD.sky(c, W, H, '#8fd3ff', '#e6f7ff'); SD.sun(c, W * .84, H * .16, S * .07, t);
          SD.clouds(c, W, H, t); SD.hills(c, W, H, G, '#9be15d', '#7dd87a');
          SD.tree(c, W * .12, G + H * .05, S * .36, t, 0); SD.flowers(c, W, H, H * .93, t);
          drawNoni(c, W * .32, y0, S * .22, { t, happy });
          pics.forEach((e, i) => SD.emo(c, e, W * (.55 + i * .2), y0 - S * .08 + Math.sin(t * 2 + i) * 6, S * .22));
        }
        return;
      }
      const day = () => { SD.sky(c, W, H, '#8fd3ff', '#e6f7ff'); SD.sun(c, W * .84, H * .16, S * .07, t); SD.clouds(c, W, H, t); SD.hills(c, W, H, G, '#9be15d', '#7dd87a'); };
      const noni = (x, y, sz, opt = {}) => drawNoni(c, x, y, sz, Object.assign({ t, dir: 1 }, opt));
      const ground = (y) => { const g = c.createLinearGradient(0, y, 0, H); g.addColorStop(0, '#97e07f'); g.addColorStop(1, '#58ad60'); c.fillStyle = g; c.fillRect(0, y, W, H); };
      // --- נוני והברווזון
      if (['park', 'hear', 'sad', 'think', 'hug', 'cookie'].includes(sc)) {
        day(); SD.tree(c, W * .12, G + H * .05, S * .42, t, 0); SD.tree(c, W * .9, G + H * .07, S * .36, t, 2);
        SD.flowers(c, W, H, H * .93, t);
        const dx = W * .62, dy = G + H * .16;
        if (sc === 'park') {
          SD.butterfly(c, W * .5 + Math.sin(t) * W * .2, H * .35 + Math.sin(t * 2) * H * .05, S * .06, t, viz.bc[0]);
          SD.butterfly(c, W * .3 + Math.cos(t * .8) * W * .15, H * .3 + Math.cos(t * 1.7) * H * .05, S * .05, t, viz.bc[1]);
          c.font = `${S * .06}px serif`; c.textAlign = 'center'; c.fillText(viz.extraBug, W * viz.bugX + Math.sin(t * 1.2) * 10, H * viz.bugY + Math.cos(t * 1.8) * 6);
          noni(ease(-W * .1, W * .45, pt / 3), G + H * .14 - Math.abs(Math.sin(t * 6)) * H * .02, S * .2);
        }
        if (sc === 'hear') { Art.ball(c, dx + S * .14, dy - S * .03, S * .11, '#58b85c'); Art.ball(c, dx + S * .02, dy - S * .05, S * .14, '#6cc568');
          SD.duck(c, dx + S * .1, dy, S * .16, t, { mood: 'sad', dir: -1 }); if (Math.sin(t * 3) > 0) SD.bubble(c, dx + S * .05, dy - S * .3, 'קוואק! קוואק!', S * .045);
          noni(W * .3, G + H * .14, S * .2); }
        if (sc === 'sad') { SD.duck(c, dx, dy, S * .24, t, { mood: 'sad', dir: -1 }); noni(W * .32, G + H * .14, S * .2); SD.cloud(c, dx, dy - S * .42, S * .1, .9); }
        if (sc === 'think') { SD.duck(c, dx, dy, S * .22, t, { mood: 'sad', dir: -1 }); noni(W * .32, G + H * .14, S * .2); SD.qmarks(c, W * .3, G - H * .1, S, t); }
        if (sc === 'hug') { const k = Math.min(1, pt / 1.5); noni(ease(W * .3, W * .5, k), G + H * .14, S * .22, { happy: k >= 1 }); SD.duck(c, ease(dx, W * .58, k), dy, S * .2, t, { mood: k >= 1 ? 'happy' : 'sad', dir: -1 }); if (k >= 1) SD.hearts(c, W, H, t, W * .54, G); }
        if (sc === 'cookie') { const k = Math.min(1, pt / 2); noni(W * .36, G + H * .14, S * .2, { happy: true }); SD.duck(c, dx, dy, S * .2, t, { mood: k >= 1 ? 'happy' : 'ok', dir: -1 });
          SD.cookie(c, ease(W * .42, dx - S * .1, k), ease(G, dy - S * .12, k) - Math.sin(k * Math.PI) * H * .12, S * .045); }
      } else if (sc === 'cross') {
        day(); SD.pine(c, W * .9, G + H * .06, S * .4, t, 1); SD.pine(c, W * .8, G + H * .04, S * .3, t, 2); SD.pond(c, W * .14, G + H * .1, W * .14, H * .05, t);
        SD.sign(c, W * .5, G + H * .1, S * .5); noni(W * .32, G + H * .2, S * .18); SD.duck(c, W * .68, G + H * .2, S * .14, t, { dir: -1 });
      } else if (sc === 'lake') {
        SD.sky(c, W, H, '#9fe3ff', '#e9fbff'); SD.sun(c, W * .15, H * .14, S * .06, t); SD.clouds(c, W, H, t);
        SD.hills(c, W, H, G - H * .1, '#9be15d', '#8fdb7e'); SD.pond(c, W * .55, G + H * .12, W * .4, H * .14, t);
        const jp = (t % 3) / 3, fx = W * .4 + jp * W * .3, fy = G + H * .1 - Math.sin(jp * Math.PI) * H * .25;
        if (jp < .95) SD.fish(c, fx, fy, S * .1, Math.cos(jp * Math.PI) * -.9, viz.fishCol);
        if (jp > .4 && jp < .9) SD.bubble(c, W * .55, G - H * .22, 'ליד הגשר!', S * .045);
        noni(W * .14, G + H * .2, S * .18); SD.duck(c, W * .26, G + H * .2, S * .13, t, { dir: 1 });
      } else if (sc === 'forest') {
        SD.sky(c, W, H, '#b8e0c8', '#e8f7ec');
        for (let i = 0; i < 7; i++) SD.pine(c, W * (i / 6), G + H * .05 + (i % 2) * H * .04, S * (.45 + (i % 3) * .08), t, i);
        ground(G + H * .08);
        c.strokeStyle = '#6d4c2f'; c.lineWidth = S * .025; c.beginPath(); c.moveTo(W * .48, H * .4); c.lineTo(W * .78, H * .38); c.stroke();
        SD.owl(c, W * .66, H * .3, S * .18, t);
        if (Math.sin(t * 1.5) > -.2) SD.bubble(c, W * .66, H * .12, 'ליד הגשר!', S * .045);
        SD.fireflies(c, W, H, t); SD.butterfly(c, W * viz.birdX + Math.sin(t * .7) * W * .05, H * viz.birdY + Math.cos(t) * 8, S * .04, t, viz.bc[2]);
        noni(W * .25, G + H * .2, S * .18); SD.duck(c, W * .37, G + H * .2, S * .13, t, { dir: 1 });
      } else if (['bridge', 'reunite', 'end'].includes(sc)) {
        day(); SD.river(c, W, G + H * .06, H * .1, t); ground(G + H * .16);
        SD.bridge(c, W * .5, G + H * .08, W * .5, H * .14); SD.flowers(c, W, H, H * .96, t);
        if (sc === 'end') SD.rainbow(c, W * .5, G, Math.min(W, H * 1.6) * .48, Math.min(1, pt / 2));
        const k = Math.min(1, pt / 2.2);
        if (sc === 'bridge') {
          SD.duck(c, W * .5, G - H * .02 - Math.sin(t * 2) * 3, S * .24, t, { baby: false, mood: 'sad', dir: -1 });
          noni(ease(-W * .05, W * .2, k), G + H * .3, S * .17); SD.duck(c, ease(W * .05, W * .32, k), G + H * .3, S * .12, t, { dir: 1 });
        } else {
          SD.duck(c, W * .5, G + H * .28, S * .26, t, { baby: false, mood: 'happy', dir: -1 }); SD.duck(c, W * .38, G + H * .29, S * .14, t, { mood: 'happy', dir: 1 });
          noni(W * .2, G + H * .3, S * .18, { happy: true }); SD.hearts(c, W, H, t, W * .44, G + H * .1);
          if (sc === 'end') SD.confetti(c, W, H, t);
        }
      }
      // --- יום ההולדת של דובי
      else if (['bhome', 'bthink', 'bparty', 'bend'].includes(sc)) {
        day(); SD.house(c, W * .72, G + H * .2, S * .42); SD.tree(c, W * .12, G + H * .08, S * .38, t, 1); SD.flowers(c, W, H, H * .95, t);
        if (sc === 'bhome') { noni(ease(-W * .1, W * .34, pt / 2.5), G + H * .22, S * .2); SD.balloon(c, W * .6, H * .3, S * .07, '#ff70a6', t); SD.balloon(c, W * .86, H * .27, S * .07, '#ffd60a', t + 1); }
        if (sc === 'bthink') { noni(W * .34, G + H * .22, S * .2); SD.qmarks(c, W * .32, G, S, t); SD.cake(c, W * .14, G + H * .2, S * .1, t); SD.easel(c, W * .52, G + H * .22, S * .16); }
        if (sc === 'bparty' || sc === 'bend') {
          SD.bear(c, W * .58, G + H * .24, S * .24, t, { happy: true }); noni(sc === 'bend' ? W * .46 : W * .3, G + H * .24, S * .2, { happy: true });
          for (let i = 0; i < 5; i++) SD.balloon(c, W * (.15 + i * .18), H * (.22 + (i % 2) * .06), S * .065, viz.ballCols[i], t + i);
          if (sc === 'bparty') SD.bubble(c, W * .3, G - H * .05, 'הפתעה!', S * .06);
          if (sc === 'bend') { SD.hearts(c, W, H, t, W * .52, G + H * .05); SD.confetti(c, W, H, t); }
        }
      } else if (sc === 'bcake') {
        SD.kitchen(c, W, H); SD.cake(c, W * .55, H * .66, S * .2, t); noni(W * .24, H * .74, S * .2, { happy: true });
      } else if (sc === 'bdraw') {
        SD.kitchen(c, W, H); SD.easel(c, W * .58, H * .76, S * .42, true); noni(W * .24, H * .74, S * .2, { happy: true });
      } else if (['brain', 'brainq', 'bumbrella', 'bshelter'].includes(sc)) {
        const sunny = sc === 'bshelter' && pt > 2.5;
        if (sunny) day(); else { SD.sky(c, W, H, '#8a9bb0', '#cfd8e3'); for (let i = 0; i < 4; i++) SD.cloud(c, ((i * W * .33 + t * 12) % (W + 300)) - 150, H * (.1 + (i % 2) * .08), W * .1, .9); SD.hills(c, W, H, G, '#7fb069', '#6a9f58'); }
        SD.tree(c, W * .2, G + H * .1, S * .48, t, 0);
        if (!sunny) SD.rain(c, W, H, t);
        if (sc === 'brain') { noni(W * .55, G + H * .24, S * .2); SD.giftBox(c, W * .64, G + H * .2, S * .07); }
        if (sc === 'brainq') { noni(W * .55, G + H * .24, S * .2); SD.qmarks(c, W * .55, G, S, t); }
        if (sc === 'bumbrella') { const x = ease(W * .45, W * .8, pt / 4); noni(x, G + H * .24, S * .2, { happy: true }); SD.umbrella(c, x, G + H * .24 - S * .34, S * .2, t); }
        if (sc === 'bshelter') { noni(W * .22, G + H * .24, S * .2, { happy: sunny }); if (sunny) SD.rainbow(c, W * .6, G + H * .1, Math.min(W, H) * .5, Math.min(1, (pt - 2.5) / 1.5)); }
      }
      // --- הכוכב הקטן שנפל
      else if (['snight', 'sfall', 'ssad', 'sthink', 'sballoons', 'sladder', 'smoon', 'send'].includes(sc)) {
        SD.night(c, W, H, t); SD.moon(c, W * .82, H * .16, S * .08, sc === 'smoon' || sc === 'send');
        SD.hills(c, W, H, G + H * .05, '#2d5a3d', '#244a32');
        SD.house(c, W * .16, G + H * .22, S * .36, true);
        const gx = W * .62, gy = G + H * .26;
        if (sc === 'snight') { noni(W * .16, G + H * .06, S * .1); }
        if (sc === 'sfall') { const k = Math.min(1, pt / 2); SD.starFace(c, ease(W * .3, gx, k), ease(H * .08, gy - S * .06, k), S * .06, t, 'ok'); if (k < 1) { c.strokeStyle = 'rgba(255,240,150,.7)'; c.lineWidth = 4; c.beginPath(); c.moveTo(W * .25, H * .04); c.lineTo(ease(W * .3, gx, k), ease(H * .08, gy - S * .06, k)); c.stroke(); } }
        if (sc === 'ssad' || sc === 'sthink') { SD.starFace(c, gx, gy - S * .06, S * .07, t, 'sad'); noni(W * .4, gy, S * .18); if (sc === 'sthink') SD.qmarks(c, W * .4, G - H * .02, S, t); }
        if (sc === 'sballoons') { const k = Math.min(1, pt / 4); const y = ease(gy - S * .06, H * .2, k); noni(W * .4, gy, S * .18, { happy: true });
          ['#ff70a6', '#4cc9f0', '#ffd60a'].forEach((col, i) => { c.strokeStyle = '#ddd'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(gx, y - S * .05); c.lineTo(gx + (i - 1) * S * .06, y - S * .2); c.stroke(); SD.balloon(c, gx + (i - 1) * S * .06, y - S * .26, S * .05, col, t + i); });
          SD.starFace(c, gx, y, S * .06, t, 'happy'); }
        if (sc === 'sladder') { const k = Math.min(1, pt / 4); SD.ladder(c, gx, gy, H * .7); noni(gx - S * .02, ease(gy, gy - H * .5, k), S * .15, { happy: true }); SD.starFace(c, gx + S * .07, ease(gy - S * .2, gy - H * .5 - S * .15, k), S * .05, t, 'happy'); }
        if (sc === 'smoon') { SD.starFace(c, W * .62, H * .2, S * .06, t, 'happy'); noni(W * .45, gy, S * .18, { happy: true }); SD.bubble(c, W * .74, H * .34, 'תודה!', S * .05); }
        if (sc === 'send') { SD.starFace(c, W * .5, H * .14, S * .06 + Math.sin(t * 3) * S * .008, t, 'happy', true); noni(W * .16, G + H * .06, S * .1, { happy: true }); }
      }
    }

    // ===== בחירת סיפור =====
    function chooser() {
      story = null; rerollViz(); covers = [];
      root.innerHTML = `<div class="picker lt-words"><h3>📖 בחרי סיפור</h3><div class="lt-wgrid st-pick"></div></div>`;
      const grid = $('.st-pick', root);
      const FIRST = { duck: 'park', bday: 'bhome', star: 'snight', moon: 'moon1', kitten: 'kit1',
        zoo: 'zoo1', train: 'tr1', garden: 'gdn1', beach: 'sea1', ant: 'ant1', colors: 'col1', cloud: 'cld1' };
      STORIES.filter(st => !st.pack || packOpen(st.pack)).forEach((st, i) => {
        const b = el('button', 'lt-wc st-card'); b.style.setProperty('--i', i);
        const pc = document.createElement('canvas'); pc.width = 320; pc.height = 220; const x = pc.getContext('2d');
        covers.push({ pc, x, sc: FIRST[st.id] });
        b.appendChild(pc); b.appendChild(el('span', 'ww', `${st.e} ${st.name}`));
        b.onclick = () => { Sound.pop(); play(st); };
        grid.appendChild(b);
      });
      Voice.say('בחרי סיפור');
    }

    // ===== קריאת סיפור =====
    function play(st) {
      story = st; rerollViz();
      root.innerHTML = `<div class="st2"><canvas></canvas><div class="st2-box"><div class="st2-text"></div>
        <div class="st-ctrl"><button class="st-again" aria-label="שוב">🔊</button><div class="st-choices"></div><button class="st-next" aria-label="הלאה">▶️</button></div></div></div>`;
      wrap = $('.st2', root); cv = $('canvas', root); c = cv.getContext('2d');
      const resize = () => { DPR = Math.min(2, window.devicePixelRatio || 1); W = wrap.clientWidth; H = wrap.clientHeight; cv.width = W * DPR; cv.height = H * DPR; c.setTransform(DPR, 0, 0, DPR, 0, 0); };
      resize(); s.on(window, 'resize', resize);
      const textEl = $('.st2-text', root), choices = $('.st-choices', root), nextB = $('.st-next', root);
      const sayPage = () => {
        const [, sent, next] = st.P[page];
        // בנקודת בחירה – מקריאים גם את האפשרויות: "לחבק אותו, או לתת לו עוגייה"
        if (Array.isArray(next)) Voice.say([sent, next[0][1], 'או', next[1][1]]); else Voice.say(sent);
      };
      function show(n) {
        page = n; pt = 0; const [, sent, next] = st.P[n];
        textEl.textContent = sent; textEl.classList.remove('bounce'); void textEl.offsetWidth; textEl.classList.add('bounce');
        Sound.whoosh();
        if (Array.isArray(next)) {
          nextB.style.visibility = 'hidden';
          choices.innerHTML = next.map(([e, l, to]) => `<button class="st-ch" data-to="${to}"><span>${e}</span>${l}</button>`).join('');
          let chBusy = false; $$('.st-ch', choices).forEach(b => b.onclick = () => { if (chBusy) return; chBusy = true; Sound.pop(); show(+b.dataset.to); });
        } else { choices.innerHTML = ''; nextB.style.visibility = next === 0 ? 'hidden' : ''; }
        sayPage();
        if (next === 0) {
          const cc = center(wrap); s.later(() => { FX.confetti(cc.x, cc.y * .6, 70); Sound.tada(); Stars.add(cc.x, cc.y, 2); }, 1500);
          s.later(() => celebrate({ emoji: '📖', title: 'הסוף! איזה סיפור יפה', say: 'עוד פעם את הסיפור?', stars: 2, again: () => App.restart() }), 7000);
        }
      }
      let lastNext = 0;
      nextB.onclick = () => { const now = Date.now(); if (now - lastNext < 700) return; lastNext = now; Sound.tap(); const nx = st.P[page][2]; if (typeof nx === 'number' && nx) show(nx); };
      $('.st-again', root).onclick = () => { Sound.tap(); sayPage(); };
      show(1);
    }

    // הכריכות חיות: מצוירות שוב כמה פעמים בשנייה, רק אלה שרואים
    function drawCovers(dt) {
      coverT -= dt; if (coverT > 0) return; coverT = Motion.calm ? .6 : .07;
      covers.forEach(({ pc, x, sc }) => { const r = pc.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) drawScene(x, 320, 220, sc, t, 9); });
    }
    s.onFrame(dt => { t += dt; pt += dt; if (!story) drawCovers(dt); if (story && c) drawScene(c, W, H, story.P[page][0], t, pt); });
    const list = STORIES.filter(st => !st.pack || packOpen(st.pack));
    if (list.length > 1) chooser(); else play(list[0]);
  }
});
