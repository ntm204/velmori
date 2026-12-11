# JavaScript preview

Phạm vi đầu tư hiện tại: JavaScript thuần `.js`, `.mjs`, `.cjs`, browser và Node.js. Không cần chạy các file để đánh giá màu.

1. Mở `core.js`: comment/JSDoc, const/let, literal, function/arrow, property, class, regex, template interpolation và dấu câu.
2. Mở `async.mjs`: import/export, async/await, try/catch/finally, optional/default/destructuring.
3. Mở `commonjs.cjs`: require, module.exports và method access.
4. Đợi JavaScript language service xong, dùng `Developer: Inspect Editor Tokens and Scopes` tại `threshold`, `label`, `name`, `trim`, `score`, `MemberStore` và `${...}`.
5. So sánh `editor.semanticHighlighting.enabled` bật/tắt trong profile thử. Một số identifier chưa thể phân loại lúc chỉ có TextMate; ghi lại khác biệt, không hứa hai chế độ giống tuyệt đối.
6. Thử selection, search match và diff. Trong bản sao không lưu, tạo lỗi thiếu dấu quote/bracket để xem diagnostics.

Kiểm tra binding const, property, template expression và callable ở cả khai báo/tham chiếu. `demo.js` là mẫu dùng trong ảnh README; `attention.js` phục vụ tác vụ theo nhánh và dữ liệu.

Fixture chỉ phục vụ JS thuần, không thể hiện cam kết hỗ trợ TypeScript/JSX hoặc ngôn ngữ khác. `attention.js` dùng cho tác vụ theo nhánh lỗi và dữ liệu. Không chạy code để xem màu.
