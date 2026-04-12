export type Language = "en" | "si";

export type Translations = {
  locale: Language;
  languageName: string;
  // Header
  shopExpiry: string;
  // Banner
  inspectionSafe: string;
  keepExpiringItems: string;
  trackShopItems: string;
  // Metrics
  expired: string;
  expiredDetail: string;
  urgent: string;
  urgentDetail: string;
  trackedStock: string;
  trackedStockDetail: string;
  healthy: string;
  healthyDetail: string;
  // Action list
  todaysActionList: string;
  whatYourDad: string;
  noUpcoming: string;
  // Categories
  categories: string;
  categories_: string;
  // Batches
  batches: string;
  currentExpiry: string;
  storeTheSame: string;
  product: string;
  brand: string;
  mfd: string;
  expires: string;
  stock: string;
  status: string;
  noActiveBatches: string;
  addFirstProduct: string;
  // Quick add
  quickAdd: string;
  createMainProduct: string;
  productName: string;
  productBrand: string;
  noBrandLeave: string;
  addProduct: string;
  // Add stock
  recordStock: string;
  selectProduct: string;
  quantity: string;
  manufactured: string;
  expiryDate: string;
  recordBatch: string;
  // Alerts
  alertCenter: string;
  pendingAlerts: string;
  noAlerts: string;
  dismiss: string;
  noBrand: string;
  mfdNotSet: string;
  // Language
  language: string;
  english: string;
  sinhala: string;
  // Extended page copy
  welcomeMessage: string;
  welcomeDetail: string;
  sourceLive: string;
  sourceDemo: string;
  noLoginWarning: string;
  liveNoteTitle: string;
  liveNoteBody: string;
  demoNoteTitle: string;
  demoNoteBody: string;
  inventorySnapshot: string;
  todayAtGlance: string;
  activeBatchesLabel: string;
  snapshotDetail: string;
  searchLabel: string;
  searchPlaceholder: string;
  searchButton: string;
  clearSearch: string;
  searchResultsLabel: string;
  noSearchResults: string;
  dueOn: string;
  notificationCenterTitle: string;
  notificationCardBody: string;
  refreshAlerts: string;
  timeLeft: string;
  actions: string;
  update: string;
  updateBatch: string;
  close: string;
  save: string;
  remove: string;
  quickAddStock: string;
  noteLabel: string;
  notePlaceholder: string;
  otherAddBrand: string;
  removeStock: string;
  removeStockTitle: string;
  batchLabel: string;
  selectBatch: string;
  noActiveBatchYet: string;
  removedQuantity: string;
  reasonLabel: string;
  reasonExpired: string;
  reasonDamaged: string;
  reasonReturned: string;
  reasonOther: string;
  notesLabel: string;
  removalNotesPlaceholder: string;
  recordRemoval: string;
  unitsLabel: string;
};

export const en: Translations = {
  locale: "en",
  languageName: "English",
  shopExpiry: "Inventra",
  inspectionSafe: "Inspection-safe workflow",
  keepExpiringItems: "Keep expiring items off the shelf before PHI officers spot them.",
  trackShopItems:
    "Track shop items by batch, get alerts starting 14 days before expiry, and give your dad one clear list to review each morning.",
  expired: "Expired",
  expiredDetail: "Batches that should be removed now.",
  urgent: "Urgent",
  urgentDetail: "Batches expiring within the next 4 days.",
  trackedStock: "Tracked Stock",
  trackedStockDetail: "Units recorded across all active batches.",
  healthy: "Healthy",
  healthyDetail: "Batches expiring more than 14 days away.",
  todaysActionList: "Schedule calendar",
  whatYourDad: "Upcoming expiry checks",
  noUpcoming: "No expiries coming up in the next 30 days. Great stock health!",
  categories: "Categories",
  categories_: "Track different product types",
  batches: "Batches",
  currentExpiry: "Current expiry table",
  storeTheSame:
    "Store the same product in different batches so different expiry dates never get mixed together.",
  product: "Product",
  brand: "Brand",
  mfd: "MFD",
  expires: "Expires",
  stock: "Stock",
  status: "Status",
  noActiveBatches:
    "No active batches yet. Add your first product and stock batch below to start tracking expiry dates.",
  addFirstProduct: "Add your first product and stock batch below.",
  quickAdd: "Quick add product",
  createMainProduct: "Add your product",
  productName: "Product name",
  productBrand: "Brand (optional)",
  noBrandLeave: "No brand / leave blank",
  addProduct: "Add product",
  recordStock: "Record stock batch",
  selectProduct: "Select a product",
  quantity: "Quantity",
  manufactured: "Manufactured date",
  expiryDate: "Expiry date",
  recordBatch: "Record batch",
  alertCenter: "Alert center",
  pendingAlerts: "Pending alerts",
  noAlerts:
    "All batches are being tracked. You'll see alerts here as items approach expiry.",
  dismiss: "Dismiss",
  noBrand: "No brand",
  mfdNotSet: "MFD not set",
  language: "Language",
  english: "English",
  sinhala: "Sinhala",
  welcomeMessage: "Welcome to Inventra!",
  welcomeDetail:
    "This helps you manage inventory in your business more easily and efficiently.",
  sourceLive: "Live Supabase data",
  sourceDemo: "Demo data",
  noLoginWarning:
    "This no-login mode is fine for local or private use, but it is not safe to expose publicly on the internet.",
  liveNoteTitle: "Live inventory status",
  liveNoteBody:
    "Your dashboard is connected to live Supabase data. Keep refreshing alerts after stock changes.",
  demoNoteTitle: "Demo mode is active",
  demoNoteBody:
    "Connect your Supabase keys in .env.local to switch from demo data to live inventory.",
  inventorySnapshot: "Inventory snapshot",
  todayAtGlance: "Today at a glance",
  activeBatchesLabel: "active batches",
  snapshotDetail:
    "Track expiring stock, removals, and safe stock levels from one dashboard.",
  searchLabel: "Product search",
  searchPlaceholder: "Search by product name",
  searchButton: "Search",
  clearSearch: "Clear",
  searchResultsLabel: "Matches",
  noSearchResults: "No products matched this search.",
  dueOn: "Due on",
  notificationCenterTitle: "Expiry alerts ready for review",
  notificationCardBody:
    "Each alert now focuses on only product name, expiry date, and time left.",
  refreshAlerts: "Refresh alerts",
  timeLeft: "Time left",
  actions: "Actions",
  update: "Update",
  updateBatch: "Update batch",
  close: "Close",
  save: "Save",
  remove: "Remove",
  quickAddStock: "Quick add stock",
  noteLabel: "Note",
  notePlaceholder: "Optional notes for this product",
  otherAddBrand: "Other / Add new brand",
  removeStock: "Remove stock",
  removeStockTitle: "Record expired or damaged items",
  batchLabel: "Batch",
  selectBatch: "Select a batch",
  noActiveBatchYet: "No active batches yet",
  removedQuantity: "Removed quantity",
  reasonLabel: "Reason",
  reasonExpired: "Expired",
  reasonDamaged: "Damaged",
  reasonReturned: "Returned",
  reasonOther: "Other",
  notesLabel: "Notes",
  removalNotesPlaceholder: "Optional reason details",
  recordRemoval: "Record removal",
  unitsLabel: "units",
};

export const si: Translations = {
  locale: "si",
  languageName: "සිංහල",
  shopExpiry: "Inventra",
  inspectionSafe: "පරීක්ෂණ-සුරක්ෂිත ක්‍රියාවලිය",
  keepExpiringItems:
    "PHI පරීක්ෂාවට පෙර කල් ඉකුත් භාණ්ඩ රාක්කයෙන් ඉවත් කර තබන්න.",
  trackShopItems:
    "බැච් අනුව භාණ්ඩ සටහන් කර, කල් ඉකුත් වීමට දින 14කට පෙරම දැනුම්දීම් ලබා, හැම උදෑසනකම පරීක්ෂා කිරීමට පැහැදිලි ලැයිස්තුවක් ලබා දෙන්න.",
  expired: "කල් ඉකුත්",
  expiredDetail: "දැන් ඉවත් කළ යුතු බැච්.",
  urgent: "හදිසි",
  urgentDetail: "ඉදිරි දින 4 තුළ කල් ඉකුත් වන බැච්.",
  trackedStock: "සටහන් තොග",
  trackedStockDetail: "සියලු සක්‍රීය බැච්වල සටහන් වූ ඒකක.",
  healthy: "හොඳ තත්ත්වය",
  healthyDetail: "දින 14කට වැඩි කාලයකින් කල් ඉකුත් වන බැච්.",
  todaysActionList: "කාලසටහන් දසුන",
  whatYourDad: "ඉදිරි කල් ඉකුත් පරීක්ෂණ",
  noUpcoming: "ඊළඟ දින 30 තුළ කල් ඉකුත් වීමක් නැත. තොග තත්ත්වය හොඳයි!",
  categories: "වර්ග",
  categories_: "වෙනස් නිෂ්පාදන වර්ග අධීක්ෂණය කරන්න",
  batches: "බැච්",
  currentExpiry: "වර්තමාන කල් ඉකුත් වගුව",
  storeTheSame:
    "එකම නිෂ්පාදනය වෙන වෙනම බැච්වල තබා, කල් ඉකුත් දිනයන් මිශ්‍ර නොවී තබන්න.",
  product: "නිෂ්පාදනය",
  brand: "වෙළඳ නාමය",
  mfd: "නිෂ්පාදිත දිනය",
  expires: "කල් ඉකුත් දිනය",
  stock: "තොග",
  status: "තත්ත්වය",
  noActiveBatches:
    "තවම සක්‍රීය බැච් නැත. කල් ඉකුත් දින අධීක්ෂණය ආරම්භ කිරීමට මුල් නිෂ්පාදනය සහ බැච් එක එක් කරන්න.",
  addFirstProduct: "පහළින් ඔබගේ මුල් නිෂ්පාදනය සහ බැච් එක එක් කරන්න.",
  quickAdd: "නිෂ්පාදනය ඉක්මනින් එක් කරන්න",
  createMainProduct: "නිෂ්පාදනය එක් කරන්න",
  productName: "නිෂ්පාදන නාමය",
  productBrand: "වෙළඳ නාමය (විකල්ප)",
  noBrandLeave: "වෙළඳ නාමයක් නැත / හිස්ව තබන්න",
  addProduct: "නිෂ්පාදනය එක් කරන්න",
  recordStock: "තොග බැච් සටහන් කරන්න",
  selectProduct: "නිෂ්පාදනය තෝරන්න",
  quantity: "ප්‍රමාණය",
  manufactured: "නිෂ්පාදිත දිනය",
  expiryDate: "කල් ඉකුත් දිනය",
  recordBatch: "බැච් සටහන් කරන්න",
  alertCenter: "දැනුම්දීම් මධ්‍යස්ථානය",
  pendingAlerts: "පොරොත්තු දැනුම්දීම්",
  noAlerts:
    "සියලු බැච් අධීක්ෂණය වෙමින් පවතී. භාණ්ඩ කල් ඉකුත් වීමට ළඟාවන විට මෙහි දැනුම්දීම් පෙන්වයි.",
  dismiss: "ඉවත් කරන්න",
  noBrand: "වෙළඳ නාමයක් නැත",
  mfdNotSet: "නිෂ්පාදිත දිනය සකසා නැත",
  language: "භාෂාව",
  english: "English",
  sinhala: "සිංහල",
  welcomeMessage: "Inventra වෙත ඔබව සාදරයෙන් පිළිගනිමු!",
  welcomeDetail:
    "ඔබගේ ව්‍යාපාරයේ භාණ්ඩ කළමනාකරණය පහසුවෙන් සහ කාර්යක්ෂමව කළමනාකරණය කිරීමට මෙය ඔබට උපකාරී වේ.",
  sourceLive: "සජීව Supabase දත්ත",
  sourceDemo: "ආදර්ශ දත්ත",
  noLoginWarning:
    "මෙම no-login මාදිලිය local හෝ private භාවිතයට සුදුසුයි. නමුත් public internet සඳහා ආරක්ෂිත නොවේ.",
  liveNoteTitle: "සජීව තොග තත්ත්වය",
  liveNoteBody:
    "ඔබගේ ඩෑෂ්බෝඩ් එක සජීව Supabase දත්ත සමඟ සම්බන්ධයි. තොග වෙනස්කම්වලට පසු දැනුම්දීම් නැවුම් කරන්න.",
  demoNoteTitle: "ඩෙමෝ මාදිලිය සක්‍රීයයි",
  demoNoteBody:
    ".env.local තුළ Supabase keys සකසා ආදර්ශ දත්තයෙන් සජීව තොග දත්තයට මාරු වන්න.",
  inventorySnapshot: "තොග සාරාංශය",
  todayAtGlance: "අද දිනයේ ඉක්මන් දසුන",
  activeBatchesLabel: "සක්‍රීය බැච්",
  snapshotDetail:
    "කල් ඉකුත් වන තොග, ඉවත් කිරීම් සහ ආරක්ෂිත තොග මට්ටම් එකම ඩෑෂ්බෝඩ් එකකින් අධීක්ෂණය කරන්න.",
  searchLabel: "නිෂ්පාදන සෙවීම",
  searchPlaceholder: "නිෂ්පාදන නාමයෙන් සොයන්න",
  searchButton: "සොයන්න",
  clearSearch: "මකන්න",
  searchResultsLabel: "ගැලපීම්",
  noSearchResults: "මෙම නමට ගැලපෙන නිෂ්පාදන හමු නොවීය.",
  dueOn: "අවසන් දිනය",
  notificationCenterTitle: "සමාලෝචනයට සූදානම් කල් ඉකුත් දැනුම්දීම්",
  notificationCardBody:
    "දැනුම්දීමක පෙන්වන්නේ නිෂ්පාදන නාමය, කල් ඉකුත් දිනය සහ ඉතිරි කාලය පමණි.",
  refreshAlerts: "දැනුම්දීම් යාවත්කාලීන කරන්න",
  timeLeft: "ඉතිරි කාලය",
  actions: "ක්‍රියා",
  update: "යාවත්කාලීන",
  updateBatch: "බැච් යාවත්කාලීන කරන්න",
  close: "වසන්න",
  save: "සුරකින්න",
  remove: "ඉවත් කරන්න",
  quickAddStock: "තොගය ඉක්මනින් එක් කරන්න",
  noteLabel: "සටහන",
  notePlaceholder: "නිෂ්පාදනයට අදාල විකල්ප සටහන්",
  otherAddBrand: "වෙනත් / නව වෙළඳ නාමයක්",
  removeStock: "තොග ඉවත් කිරීම",
  removeStockTitle: "කල් ඉකුත් හෝ හානි වූ අයිතම සටහන් කරන්න",
  batchLabel: "බැච්",
  selectBatch: "බැච් එකක් තෝරන්න",
  noActiveBatchYet: "තවම සක්‍රීය බැච් නැත",
  removedQuantity: "ඉවත් කළ ප්‍රමාණය",
  reasonLabel: "හේතුව",
  reasonExpired: "කල් ඉකුත්",
  reasonDamaged: "හානි වූ",
  reasonReturned: "ආපසු ලැබුණු",
  reasonOther: "වෙනත්",
  notesLabel: "සටහන්",
  removalNotesPlaceholder: "විකල්ප හේතු විස්තර",
  recordRemoval: "ඉවත් කිරීම සටහන් කරන්න",
  unitsLabel: "ඒකක",
};
