# TASK.md — Trợ lý AI tư vấn sản phẩm (Gemini) cho LuisGaf Store

> Vai trò: Tech Lead. Dành cho Antigravity IDE lập trình theo từng checklist.
> Gốc dự án: `D:\project` (frontend tĩnh HTML/CSS/JS + backend Node.js/Express + MySQL trong `server/`).

## 0. Kết quả khảo sát (hiện trạng)

**Stack thật:** Node.js + Express + MySQL (KHÔNG phải PHP). Express vừa phục vụ static file vừa phục vụ `/api/*`. Vì vậy endpoint trung gian là `POST /api/chat` (không phải `api/chat.php`).

**Đã có sẵn (KHÔNG viết lại từ đầu, chỉ nâng cấp):**
| Thành phần | File | Hiện trạng |
|---|---|---|
| Endpoint Gemini | `server/routes/chat.js` | Đã gọi Gemini, đọc `process.env.GEMINI_API_KEY`, nạp sản phẩm từ MySQL vào `system_instruction` |
| Widget | `assest/javascript/chat.js`, `assest/css/chat.css` | Nút nổi, quick reply, typing indicator |
| Nhúng widget | `index/store/product/cart-detail/warranty.html` | Đã có `chat.css` + `chat.js` |
| Bảo mật key | `server/.gitignore` có `.env` | Key nằm trong `server/.env` |
| DB | bảng `SanPham, DanhMuc, ThuongHieu` | cột: `tensp, giaban, giagoc, soluongtonkho, baohanh, mota, trangthai` |

**Khoảng trống cần làm (gap analysis):**
1. Lịch sử chat chỉ nằm trong biến JS `history` → mất khi reload/chuyển trang. Chưa dùng `sessionStorage`.
2. Lỗi API chỉ hiện 1 thông báo chung; không phân biệt quá tải (429/503), timeout, mất mạng, chưa có nút "Thử lại".
3. Key đang gắn trên URL (`?key=...`) → dễ lọt vào log. Phải chuyển sang header `x-goog-api-key`.
4. Mỗi request đều query DB toàn bộ sản phẩm → tốn tài nguyên, chưa cache.
5. Chưa validate input (độ dài message, cấu trúc history), chưa rate limit, `cors()` đang mở toàn bộ.
6. `LEFT(mota,200)` có thể cắt mất thông số; chưa có trường thông số chính gọn.
7. AI có thể bịa link/ID → cần kiểm chứng ID với catalog trước khi trả về.
8. Chưa có `.gitignore` ở thư mục gốc; `.env.example` thiếu biến Gemini.
9. `chat.css` hardcode `#e44d26` trong khi theme site dùng `--primary-color: #e30019` (`base.css`) → lệch giao diện.
10. Chưa xác minh `checkout.html`, `order-tracking.html`, `trade-in.html` đã nhúng widget chưa; `admin.html` KHÔNG được nhúng.

---

## 1. Bảo mật key & cấu hình

- [x] **Tạo** `D:\project\.gitignore` với tối thiểu: `.env`, `server/.env`, `node_modules/`, `server/node_modules/`, `*.log`.
- [x] **Kiểm tra** `server/.env` chưa bị track: chạy `git ls-files server/.env`. Nếu có output → `git rm --cached server/.env` và **thu hồi/đổi GEMINI_API_KEY** (coi như đã lộ).
- [x] **Quét lộ key phía client**: tìm chuỗi `AIza` và `GEMINI` trong `*.html` và `assest/javascript/*.js` → kết quả phải rỗng.
- [x] **Sửa** `server/.env.example`, thêm (giá trị giả):
  ```
  GEMINI_API_KEY=your_gemini_api_key
  GEMINI_MODEL=gemini-flash-latest
  CHAT_RATE_LIMIT_PER_MIN=15
  CHAT_CATALOG_TTL_SEC=300
  ALLOWED_ORIGINS=http://localhost:3000,https://dominhhuy-dh52300654.up.railway.app
  ```
- [x] **Sửa** `server/server.js`: thay `app.use(cors())` bằng `cors({ origin: <danh sách từ ALLOWED_ORIGINS> })`. Giữ `express.json({ limit: '20kb' })`.
- [ ] Trên Railway: đặt `GEMINI_API_KEY` ở mục Variables (không commit).

## 2. Backend — nâng cấp `server/routes/chat.js`

Tách logic thành các hàm nhỏ (cùng file hoặc `server/services/geminiService.js`):

- [x] `loadCatalog()` → đọc SP `trangthai=1 AND soluongtonkho>0`, **cache in-memory** theo `CHAT_CATALOG_TTL_SEC`. Trả về mảng `{id,name,category,brand,price,oldPrice,stock,warranty,specs}`.
- [x] `invalidateCatalogCache()` → export để `routes/admin.js` gọi sau khi thêm/sửa/xoá sản phẩm (hoặc để TTL tự hết hạn).
- [x] `buildSystemInstruction(catalog)` → giữ prompt hiện có; mỗi sản phẩm **một dòng gọn**:
  `[ID:12|laptop] Tên | Hãng | Giá | Còn | BH | product.html?id=12 | Thông số chính`
  Thông số chính = rút gọn từ `mota` (≤ 160 ký tự, bỏ xuống dòng). Thêm quy tắc: *so sánh thì chỉ đặt cạnh các SP có trong danh sách; thiếu thông số thì nói "chưa có thông tin"*; *ngân sách: tổng giá combo không vượt ngân sách khách nêu*.
- [x] `sanitizeHistory(history)` → chỉ nhận `role ∈ {user, model}`, `text` là string ≤ 1500 ký tự, tối đa 10 phần tử, **bắt đầu bằng role `user`**, bỏ phần tử rỗng, loại tin cuối trùng `message`.
- [x] `callGemini({ systemInstruction, contents })` → `fetch` tới `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent` với header `x-goog-api-key` (KHÔNG để key trên URL), `AbortController` timeout 20s, **retry 1 lần** (chờ 800ms) khi HTTP 429/503.
- [x] `extractReply(data)` → lấy text ghép từ mọi `parts`; nếu `promptFeedback.blockReason` hoặc không có candidate → trả mã `AI_BLOCKED`.
- [x] `validateReplyLinks(reply, catalog)` → với mọi `product.html?id=N` trong reply, nếu N không có trong catalog thì xoá/thay bằng tên SP không link; trả thêm danh sách `suggested` (≤ 3) gồm các SP hợp lệ được nhắc tới.
- [x] `mapGeminiError(status, err)` → ánh xạ sang `{httpStatus, code, message}` theo bảng lỗi bên dưới.
- [x] **Tạo** `server/middleware/chatRateLimit.js` → giới hạn theo IP (`CHAT_RATE_LIMIT_PER_MIN`), in-memory, trả 429 `RATE_LIMITED`. Gắn vào `router.post('/', chatRateLimit, handler)`. (Xem thư mục `server/middleware` hiện có trước để tránh trùng tên.)
- [x] Không log nội dung key; chỉ log `status` + `error.message` rút gọn.

### 2.1 Hợp đồng API

**Request** `POST /api/chat` (`Content-Type: application/json`)
```json
{
  "message": "Build PC gaming tầm 15 triệu",
  "history": [
    { "role": "user",  "text": "Xin chào" },
    { "role": "model", "text": "Chào bạn! Bạn cần tư vấn gì?" }
  ]
}
```
Ràng buộc: `message` string, trim, 1–300 ký tự; `history` tuỳ chọn, ≤ 10 phần tử.

**Response 200**
```json
{
  "reply": "**PC Gaming X** - **14.990.000đ** ... product.html?id=12",
  "suggested": [
    { "id": 12, "name": "PC Gaming X", "price": "14.990.000đ", "url": "product.html?id=12" }
  ]
}
```
`suggested` là tuỳ chọn (có thể rỗng).

**Response lỗi** (giữ `error` là string để tương thích frontend cũ, thêm `code`)
```json
{ "error": "Trợ lý đang quá tải, vui lòng thử lại sau ít giây.", "code": "AI_OVERLOADED" }
```
| code | HTTP | Khi nào | Thông báo thân thiện (tiếng Việt) |
|---|---|---|---|
| `EMPTY_MESSAGE` | 400 | message rỗng | "Bạn hãy nhập câu hỏi nhé." |
| `MESSAGE_TOO_LONG` | 400 | > 300 ký tự | "Tin nhắn hơi dài, bạn rút gọn giúp mình nhé." |
| `RATE_LIMITED` | 429 | vượt rate limit hoặc Gemini 429 | "Bạn gửi hơi nhanh, đợi vài giây rồi thử lại nhé." |
| `AI_OVERLOADED` | 503 | Gemini 503/hết quota sau retry | "Trợ lý đang quá tải, vui lòng thử lại sau ít giây." |
| `AI_TIMEOUT` | 504 | quá 20s | "Trợ lý phản hồi chậm, bạn thử lại nhé." |
| `AI_BLOCKED` | 200/422 | bị chặn an toàn/không có kết quả | "Mình chưa trả lời được câu này, bạn hỏi cách khác nhé." |
| `NO_API_KEY` | 503 | thiếu `GEMINI_API_KEY` | "Trợ lý AI đang bảo trì. Liên hệ hotline 1800.6301." |
| `SERVER_ERROR` | 500 | lỗi khác (DB...) | "Có lỗi xảy ra, vui lòng thử lại sau." |

**Gemini REST (tham chiếu)**
```json
POST .../models/{GEMINI_MODEL}:generateContent   // header: x-goog-api-key
{
  "systemInstruction": { "parts": [{ "text": "<prompt + danh sách SP>" }] },
  "contents": [ { "role": "user", "parts": [{ "text": "..." }] } ],
  "generationConfig": { "temperature": 0.6, "maxOutputTokens": 1024 }
}
```

## 3. Frontend — nâng cấp `assest/javascript/chat.js`

Giữ cấu trúc IIFE hiện tại. Thêm/sửa hàm:

- [x] `loadSession()` → đọc `sessionStorage['luisgaf_chat_v1']` = `{ history:[{role,text}], quickUsed:boolean, open:boolean }`; bọc `try/catch` (phòng storage bị chặn).
- [x] `saveSession()` → ghi lại sau mỗi tin nhắn; **cắt tối đa 20 tin** gần nhất.
- [x] `renderHistory()` → khi khởi tạo, dựng lại bong bóng từ `history`; nếu `quickUsed` thì ẩn quick reply; nếu `open` thì mở lại cửa sổ.
- [x] `resetChat()` + nút "🗑 Cuộc trò chuyện mới" trong header → xoá `sessionStorage`, hiện lại lời chào + quick reply.
- [x] `mapErrorToMessage(code, httpStatus)` → trả thông báo thân thiện theo bảng lỗi ở 2.1; mất mạng (`fetch` throw) → "Không kết nối được máy chủ, kiểm tra mạng và thử lại."
- [x] `addRetryButton(lastText)` → sau lỗi hiện nút "Thử lại" gửi lại đúng tin cuối; **không push tin lỗi vào `history`**; nếu lỗi thì pop tin `user` vừa push để history không lệch lượt.
- [x] `sendMessage(text)` → giữ chặn gửi khi `isTyping`; khóa input + nút gửi lúc chờ; timeout client 25s bằng `AbortController`.
- [x] `renderSuggested(suggested)` → nếu response có `suggested`, hiện tối đa 3 thẻ nhỏ (tên + giá + link "Xem") dưới bong bóng bot.
- [x] Cập nhật bộ câu hỏi gợi ý (giữ nút hiện có, thêm 1–2 nút): *"So sánh 2 con chuột gaming dưới 1 triệu"*, *"Tai nghe + micro stream tầm 3 triệu"*.
- [x] Cố định `API`: ưu tiên đường dẫn tương đối `'/api/chat'` khi site được Express phục vụ; chỉ fallback URL tuyệt đối hiện tại khi mở bằng `file://`.
- [x] Chống XSS: giữ `escapeHtml` trước `formatText`; link chỉ cho phép whitelist trang nội bộ như regex hiện tại.
- [x] Rà soát nhúng widget: đảm bảo `chat.css` + `chat.js` có trong `checkout.html`, `order-tracking.html`, `trade-in.html`; **không** thêm vào `admin.html`.

## 4. Giao diện — đồng bộ `assest/css/chat.css`

- [x] Thay màu hardcode `#e44d26` / `#c43d1a` bằng `var(--primary-color)` / `var(--primary-hover)`; link trong bong bóng dùng `var(--primary-color)` (đang inline `#e30019` trong `formatText` → chuyển sang class `.chat-link`).
- [x] Dùng token có sẵn: `--radius-lg`, `--shadow-lg`, `--border-color`, `--gray-color`.
- [x] Thêm style: `.chat-retry`, `.chat-suggested` (thẻ SP nhỏ), nút `.chat-reset`, trạng thái `:disabled` cho input.
- [x] Mobile (≤ 480px): cửa sổ chat `max-height: 80vh`, không che nút giỏ hàng/footer; kiểm tra `z-index: 9000` không đè modal đăng nhập (`.modal`) — nếu đè thì hạ xuống dưới modal.
- [x] Typing indicator: giữ 3 chấm nhảy; thêm `aria-live="polite"` cho vùng `#chat-messages`, `aria-label` cho nút toggle/gửi.

## 5. Tiêu chí kiểm tra (Acceptance)

**Bảo mật**
- [x] `git ls-files` không chứa `.env`; tìm `AIza` trong repo (trừ `.git`) = 0 kết quả.
- [ ] DevTools → Network: request `/api/chat` không chứa key; URL gọi Gemini chỉ tồn tại ở server.
- [ ] Gọi từ origin lạ bị CORS chặn.

**Chức năng**
- [ ] "Build PC 15 triệu" → trả về SP **có thật** trong DB, đúng giá, link `product.html?id=` mở được trang chi tiết.
- [ ] "So sánh [SP A] và [SP B]" → so sánh bám sát thông số lấy từ DB, không bịa thông số.
- [ ] Hỏi SP không có trong kho → AI nói rõ là shop chưa có, đề xuất phương án gần nhất.
- [ ] Hỏi ngoài chủ đề → từ chối lịch sự.
- [ ] Đổi giá/tồn kho trong DB → trong ≤ TTL cache chat phản ánh dữ liệu mới.
- [ ] Tin nhắn rỗng / > 300 ký tự / history sai định dạng → 400 đúng `code`, không crash.
- [ ] Gửi > `CHAT_RATE_LIMIT_PER_MIN` request/phút → 429 `RATE_LIMITED`.

**Giao diện & trải nghiệm**
- [ ] Nút nổi hiển thị ở góc phải dưới trên mọi trang đã nhúng; màu khớp theme site.
- [ ] Reload hoặc chuyển trang trong cùng tab → lịch sử chat còn nguyên; đóng tab → mất (đúng `sessionStorage`).
- [ ] "Cuộc trò chuyện mới" xoá sạch lịch sử.
- [ ] Hiệu ứng "đang nhập" hiện trong lúc chờ và biến mất khi có kết quả/lỗi.
- [ ] Giả lập lỗi (tắt mạng / đổi key sai / mock 503) → hiện đúng thông báo thân thiện + nút "Thử lại", không còn trạng thái treo, input được mở lại.
- [ ] Hoạt động tốt ở 360px, 768px, desktop; không tràn ngang.

## 6. Thứ tự thực hiện đề xuất

1. Mục 1 (bảo mật) → 2. Mục 2 (backend) → 3. Mục 3 (frontend logic) → 4. Mục 4 (CSS) → 5. Mục 5 (kiểm thử toàn bộ).

## 7. Ngoài phạm vi (không làm ở đợt này)

- Streaming (SSE) từ Gemini, lưu lịch sử vào DB, đăng nhập bắt buộc để chat, function calling / giỏ hàng qua AI.

---

## 8. Bổ sung sau nghiệm thu code (11/12/2026)

**Ưu tiên cao (lỗi chức năng)**
- [ ] `server/routes/chat.js` › `sanitizeHistory`: hiện **ném 400 `INVALID_HISTORY`** nếu 1 tin > 1500 ký tự. Câu trả lời của bot (`maxOutputTokens: 1024`) hoàn toàn có thể vượt 1500 ký tự → lượt chat kế tiếp bị 400 và phiên chat "kẹt" đến khi bấm "Cuộc trò chuyện mới". Sửa: **cắt** (`slice(0, 1500)`) hoặc bỏ phần tử quá dài thay vì ném lỗi; chỉ ném lỗi khi sai kiểu dữ liệu/role.
- [ ] `assest/javascript/chat.js` › `sendMessage(text, retry=true)`: khi bấm "Thử lại", tin `user` đã bị `pop()` ở lần lỗi trước nhưng **không được push lại** → thành công thì `history` chỉ có `model` (mất lượt user, có thể 2 `model` liền nhau, reload trang mất câu hỏi). Sửa: khi `retry` thì `history.push({ role:'user', text })` trước khi gửi (không render lại bong bóng user).
- [ ] `server/routes/chat.js` › `validateReplyLinks`: dùng `safeReply.includes('product.html?id=1')` sẽ **khớp nhầm** `id=12`, `id=100`… → `suggested` hiện sai sản phẩm, và thứ tự theo catalog chứ không theo thứ tự được nhắc. Sửa: dùng `matchAll(/product\.html\?id=(\d+)/g)` lấy ID chính xác, loại trùng, giữ thứ tự xuất hiện, lấy tối đa 3.
- [ ] `validateReplyLinks`: `replace(/\s{2,}/g, ' ')` **xoá luôn xuống dòng** (`\n\n`, `\n  -`) → danh sách gạch đầu dòng dính thành 1 đoạn. Sửa: chỉ gộp khoảng trắng ngang `/[ \t]{2,}/g`; khi xoá link ID lạ nên thay bằng chuỗi như `(không có link)` hoặc xoá cả cụm "Xem chi tiết: …" để không để lại câu cụt.
- [ ] `extractReply`: nếu `text` rỗng (ví dụ `finishReason` = `MAX_TOKENS`/`SAFETY`, hoặc model "thinking" ăn hết token) thì đang trả `reply: ''` → frontend hiện "Xin lỗi, tôi không hiểu" và **lưu câu này vào history**. Sửa: reply rỗng → ném `AI_BLOCKED`; cân nhắc tăng `maxOutputTokens` (≥ 2048) hoặc tắt/giảm thinking cho `gemini-flash-latest`.

**Ưu tiên trung bình (độ tin cậy / bảo mật)**
- [ ] `server/server.js`: origin lạ gọi `callback(new Error(...))` → Express trả **HTML 500 kèm stack trace** (khi chưa `NODE_ENV=production`). Sửa: trả JSON 403 `{ error, code: 'CORS_BLOCKED' }` qua error-handler; đặt `NODE_ENV=production` trên Railway.
- [ ] `server/server.js`: whitelist chỉ có `localhost:3000` + domain Railway → truy cập qua `127.0.0.1:3000`, IP LAN (test điện thoại) hoặc domain tuỳ chỉnh sẽ **chặn toàn bộ `/api/*`** (không riêng chat). Sửa: cho phép thêm same-origin (so `new URL(origin).host` với `req.headers.host`) hoặc bổ sung các origin dev vào `ALLOWED_ORIGINS`.
- [ ] `server/server.js`: thêm error-handler JSON cho body quá `20kb`/JSON hỏng (hiện trả HTML 413/400, không có `code`) để đáp ứng tiêu chí "history sai định dạng → 400 đúng `code`".
- [ ] `server/routes/chat.js` › `callGemini`: lỗi Gemini 400/401/403/404 (sai key, sai model) đều thành `SERVER_ERROR 500` và log **không có status upstream** → khó chẩn đoán. Sửa: log `response.status` của Gemini (không log key/body nhạy cảm); ánh xạ 401/403 → `NO_API_KEY` (503).
- [ ] `server/middleware/chatRateLimit.js`: `Map` không bao giờ xoá key IP cũ → rò rỉ bộ nhớ chậm. Sửa: dọn định kỳ (`setInterval(...).unref()`) hoặc xoá key khi mảng rỗng.
- [ ] `.gitignore` gốc: thêm `.env.*` và `!.env.example` (phòng `.env.local`, `.env.production`).
- [ ] Chạy thực tế `git ls-files server/.env` và tìm `AIza` trong repo (mục 1 và 5 đã tick nhưng chưa có bằng chứng kiểm chứng trong code review này).

**Ưu tiên thấp (UX / giao diện)**
- [ ] `chat.js`: nếu đang chờ phản hồi mà bấm "Cuộc trò chuyện mới" thì reply cũ vẫn được push vào `history` mới → vô hiệu hoá nút reset khi `isTyping` (hoặc huỷ request bằng `AbortController`).
- [ ] `chat.js`: `response.json()` ném lỗi khi server/proxy trả HTML (502 Railway…) → đang hiện "Không kết nối được máy chủ"; nên bắt riêng và dùng thông báo theo `response.status`.
- [ ] `chat.js`: tin `user` đang chờ mà reload trang sẽ lưu `history` kết thúc bằng `user` không có phản hồi → bổ sung xử lý khi `renderHistory()` (hiện nút "Thử lại" hoặc bỏ tin treo).
- [ ] `chat.css`: nút `.chat-reset` có thể làm header chật/xuống dòng ở 360px (chữ dài + avatar + nút đóng) → rút gọn thành icon `🗑` kèm `aria-label`/`title` ở ≤ 480px.
- [ ] Xác minh `base.css` có đủ token chat.css đang dùng: `--primary-hover`, `--radius-sm`, `--radius-md`, `--radius-lg`, `--shadow-sm`, `--shadow-lg`, `--border-color`, `--gray-color` (chưa đọc ở đợt này); và `modal.js` thực sự dùng class `.modal.active` để `z-index: 9001` có hiệu lực.
- [ ] Xác minh `admin.html` không có `chat.css` ở `<head>` (phần cuối trang đã không có `chat.js`).
- [ ] `trade-in.html` vẫn hardcode `#e44d26` trong `<style>` riêng của trang (ngoài phạm vi widget, nhưng lệch theme `#e30019`).
