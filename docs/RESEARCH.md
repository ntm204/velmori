# Cơ sở nghiên cứu và quyết định thiết kế Velmori

## Phạm vi và mức độ bằng chứng

Sản phẩm tập trung JavaScript thuần `.js`, `.mjs`, `.cjs` cho browser/Node.js. Hai bản hiện hành: Deep và Light. JSX, TypeScript, framework embedded và ngôn ngữ khác chưa nằm trong cam kết QA.

Có ba loại bằng chứng: tài liệu API/chuẩn; nghiên cứu công bố và ý kiến cộng đồng; kiểm tra tự động trên code. Không coi chúng tương đương. Chưa có user study, eye tracking hoặc dữ liệu retention của người cài Velmori.

## Màu và chú ý khi đọc code

[Elliot, 2015](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2015.00368/full) tổng quan color psychology và các hạn chế phương pháp/ngữ cảnh. Không suy ra một hex làm mọi lập trình viên tập trung hơn hoặc nền tối có lợi cho mọi người.

[Sarkar, PPIG 2015](https://www.ppig.org/files/2015-PPIG-26th-Sarkar1.pdf) nghiên cứu 10 người với code Python và ghi nhận tác động của syntax coloring đến thời gian tác vụ. [Beelders & du Plessis](https://bop.unibe.ch/JEMR/article/view/2429/0) lại không thấy khác biệt có ý nghĩa thống kê ở một số chỉ số, dù người tham gia thích code màu. Vì vậy đẹp, dễ chịu và hiệu quả tác vụ cần đo riêng.

[McCabe và cộng sự, 2023](https://www.ppig.org/files/2023-PPIG-34th-mccabe.pdf) cho thấy hướng được ánh nhìn bằng highlight chưa đồng nghĩa cải thiện kết quả tìm lỗi. [Montalvo và cộng sự, 2024](https://link.springer.com/article/10.3758/s13414-024-02899-2) phân biệt vai trò màu trong dẫn hướng và hình dạng trong xác minh mục tiêu; bối cảnh này không trực tiếp là theme JS. Không vẽ một heatmap giả về nơi “dev luôn nhìn đầu tiên”.

Quyết định theo tác vụ:

| Tác vụ | Nhóm cần rõ | Thiết kế |
| --- | --- | --- |
| Theo nhánh thực thi | if/return/throw/await | Control có màu riêng và đậm |
| Tìm thao tác/callback | Function và method | Cùng màu callable, chữ đứng; giữ nhất quán khai báo/tham chiếu |
| Theo dữ liệu | Binding/parameter/property | Parameter italic; binding và property chữ đứng, có màu riêng |
| Nhận ra class | Class/constructor sau semantic | Màu khác callable, chữ đứng |
| Đọc literal/text | Số, boolean/null, string/template | Nhóm literal và string riêng; expression trong template không bị tô như string |
| Đọc ý định | Comment/JSDoc | Neutral nhưng đủ tương phản, không giấu comment bằng opacity thấp |
| Sửa code | Selection/search/diff/debug | Màu trạng thái, viền và ký hiệu bổ trợ; giữ focus bàn phím rõ |

Đây là quyết định sản phẩm, chưa phải thứ tự chú ý đã đo. `.map(label)` có map=method và label=function nên cùng màu callable là có chủ đích; xem nghiên cứu corpus bên dưới.

## Tương phản và phân biệt màu

[W3C contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) cung cấp mốc 4.5:1 cho chữ thường trong điều kiện áp dụng. [Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) nhắc không truyền đạt thông tin chỉ qua màu. Velmori mượn thước đo cho những cặp đã kiểm tra, không tuyên bố đạt toàn bộ WCAG.

Audit kiểm tra syntax trên editor/current line/selection/search cùng một số overlay tổng hợp. Khoảng cách [Oklab](https://bottosson.github.io/posts/oklab/) giúp tìm cặp gần nhau để xem xét; không dùng một ngưỡng tự đặt để khẳng định colorblind-safe. Alpha là mô hình sRGB, chưa đo pixel renderer. ANSI background, extension decorations, accessibility mode và fallback vẫn cần kiểm tra trực tiếp.

Màu sắc rực trên nền sáng cần tăng độ phân biệt hue/saturation nhưng vẫn đủ chênh sáng. Benchmark [Atom One Light](https://github.com/atom/one-light-syntax/blob/master/styles/colors.less) và [Light Owl](https://github.com/sdras/night-owl-vscode-theme) giúp so sánh cách phối light riêng. Không sao chép palette hai theme đó. Light giữ UI Quiet Light của Microsoft theo MIT, có điều chỉnh selection fill để giữ syntax đọc được.

## Cộng đồng và đối thủ

[Thảo luận r/vscode](https://www.reddit.com/r/vscode/comments/1hwnigd/whats_your_favourite_theme_in_vscode/) và [r/Frontend](https://www.reddit.com/r/Frontend/comments/16o7wuc/what_is_your_favorite_vs_code_theme/) thể hiện nhiều gu: Catppuccin, One Dark, Tokyo Night, SynthWave, theme tự chỉnh. Đây là mẫu tự chọn, không xác minh quốc tịch và không đại diện thị trường.

[One Dark Pro](https://github.com/Binaryify/OneDark-Pro), [Catppuccin](https://github.com/catppuccin/vscode), [Tokyo Night](https://github.com/tokyo-night/tokyo-night-vscode-theme) và [SynthWave](https://github.com/robb0wen/synthwave-vscode) là benchmark về nhận diện, variant, tùy chỉnh và hệ màu. Không lấy download/star làm bằng chứng chất lượng hoặc nguyên nhân thành công.

Tên và screenshot có thể ảnh hưởng bước được tìm thấy/cài thử; khả năng đọc, ổn định highlight, UI đầy đủ và bảo trì cần đánh giá trong sử dụng. Không đủ dữ liệu để kết luận theme ít lượt cài là “tên dở” hoặc “chất lượng thấp”. Velmori dùng tên riêng tách tác giả tuaninhit; chưa xác minh độc quyền tên.

## Nghiên cứu 1.000 file

Đã phân tích 1.000 file nội dung khác nhau theo SHA256 từ 5 npm package, 33.993 dòng và 27.600 semantic token. Corpus có cả published/transpiled JavaScript, thiên về utility/date/async, không đại diện mọi dự án JS. Không chạy mã corpus, không dùng các package đó làm dependency extension.

- [Kết quả và số liệu](CORPUS-1000.md).
- [Diễn giải, `.map(label)` và cách tái lập](RESEARCH.md).
- [Manifest 1.000 đường dẫn/hash và nguồn](CORPUS-MANIFEST.json).

Lexical → semantic khác màu không tự động là conflict: callback có thể được làm rõ là function, constructor được làm rõ là class. Không hardcode màu chỉ theo tên “map”, vì tên đó còn có thể là parameter/variable. Corpus không chứng minh palette đẹp hoặc không còn lỗi.

## Kế hoạch user study tiếp theo

Đề xuất thử khám phá với 6–8 người dùng JS có kinh nghiệm khác nhau. Cùng font/zoom/màn hình trong mỗi buổi, dùng code có độ khó tương đương và đảo thứ tự theme để giảm học thuộc. Giao tác vụ theo nhánh lỗi, tìm khai báo/callback, đọc property/template, selection và diff.

Ghi đúng/sai, thời gian và chỗ phải nhìn lại; hỏi riêng đẹp, dễ đọc, quen thuộc và cảm giác khó chịu. Sau 3–7 ngày hỏi còn dùng không, đã override màu nào và vì sao. Chưa thực hiện; không hứa tăng năng suất hay lợi ích sức khỏe từ nghiên cứu hiện có.

Nguồn triển khai: [Color theme guide](https://code.visualstudio.com/api/extension-guides/color-theme), [Syntax guide](https://code.visualstudio.com/api/language-extensions/syntax-highlight-guide), [Semantic guide](https://code.visualstudio.com/api/language-extensions/semantic-highlight-guide), [Theme colors](https://code.visualstudio.com/api/references/theme-color). Palette và audit hiện hành là nguồn số đo; không dùng screenshot/ghi chú của bản thử cũ.


---

## Corpus interpretation and reproduction

# Diễn giải nghiên cứu 1.000 file JavaScript

## Kết luận tại `.map(label);`

Đã chạy provider thực trên chính `samples/javascript/core.js`, không chỉ fixture gần giống:

| Thành phần | Phân loại | Màu Deep | Màu Light | Ý nghĩa |
| --- | --- | --- | --- | --- |
| `map` | method, defaultLibrary | #69E1D4 | #AD0048 | Method của Array |
| `label` khi khai báo | function, declaration/readonly/local | #69E1D4 | #AD0048 | Binding chứa arrow function |
| `label` trong `.map(label)` | function, readonly/local | #69E1D4 | #AD0048 | Function được truyền làm callback, không biến thành một giá trị thường |
| `MemberStore` | class | #F1D978 | #855600 | Nhóm class riêng, chữ đứng |

Hai tên `map` và `label` cùng màu là **có chủ đích và phù hợp semantic**, không phải class rule ghi đè. Method/function cùng nhóm callable, cùng chữ đứng. Dấu `.`, `(`, `)` và `;` có scope punctuation; bracket-pair colorization của VS Code có thể thêm màu theo độ lồng, độc lập với tên symbol.

Trong ảnh, sự gần nhau về hue của `map` và `label` không chứng minh lỗi. Cú pháp `.map(label)` đã phân biệt method và đối số; việc callback cũng là function nên vẫn giữ nhận diện callable. Không sửa `label` thành màu variable chỉ vì nó nằm trong ngoặc, vì như vậy mất tính nhất quán giữa khai báo và tham chiếu. Chưa có thử nghiệm người dùng cho thấy tách màu callback/method tốt hơn.

Theo [MDN Array.map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map), map nhận callback và tạo mảng mới từ kết quả gọi callback trên từng phần tử. [Microsoft semantic guide](https://code.visualstudio.com/api/language-extensions/semantic-highlight-guide) giải thích semantic provider dùng ngữ cảnh symbol và phủ màu lên TextMate.

## Dữ liệu thực tế

Đã đọc/tokenize 1.000 file nội dung khác nhau theo SHA256, tổng 33.993 dòng/1.064.304 byte UTF-8. Nguồn: Lodash 365, Ramda 358, Underscore 160, Async 76, Day.js 41. Các version cụ thể và hash tarball nằm trong CORPUS-MANIFEST.json. Không chạy/import mã của corpus.

190.522 TextMate token cho mỗi palette, 27.600 semantic token. Không gặp syntactic diagnostic hoặc tokenizer stoppedEarly trong tập chọn. Đây không phải đánh giá tính đúng của chức năng thư viện.

Đây là published JavaScript trong npm tarball; có cả output đã transpile. Nhiều file là module utility nhỏ, chỉ đến từ 5 thư viện. Không gọi đây là 1.000 repository, 1.000 lập trình viên hoặc mẫu đại diện mọi JS/frontend/framework. Các version được pin để tái lập, không khuyến nghị thêm chúng làm dependency runtime.

Chọn file theo thứ tự ổn định, luân phiên qua các package; loại content trùng hash, bundle/minified, locale, file dưới 64 hoặc trên 60.000 ký tự, ít hơn 4 dòng, dòng dài trên 800 ký tự. Dừng ở đúng 1.000 file; không sinh thêm code để đủ số.

## Các điểm đáng chú ý

- Có `map` là method, function, variable hoặc parameter trong corpus. Ví dụ tham số `map` có thể là bảng tra cứu, không phải Array.map. Vì vậy **không hardcode mọi chữ “map” thành màu method**.
- Lexical → semantic có thay đổi màu function/class/property/variable. Đây không tự động là conflict: grammar chỉ nhìn cấu trúc một file, provider có thêm thông tin symbol. Các số chuyển màu được báo đầy đủ, không gọi tỷ lệ đó là tỷ lệ lỗi.
- Corpus cho thấy nhiều callable reference được grammar coi là variable trước khi semantic sẵn sàng. Callback `label` là ví dụ cùng loại. Không có cách theme thuần JSON suy luận mọi function trước provider mà không thêm heuristic dễ sai.
- noResolve=true giữ phạm vi project hữu hạn và không tự cài dependency ngoài. Vì vậy symbol import chưa giải được đầy đủ; kết quả với full project/tsconfig có thể khác.
- Ảnh vẫn có thể chịu ảnh hưởng font/glyph fallback, selection, bracket pair, diagnostics và extension ngoài theme. Corpus không đo pixel editor hoặc ánh nhìn người dùng.

## Quy tắc callback

Không đổi palette hoặc phân loại `.map(label)` vì không có bằng chứng lỗi ở chính đoạn này. Bổ sung regression `[{ name: 'Ada' }].map(label)` trong semantic test, để `label` được kiểm tra ở cả khai báo, gọi và truyền callback. Báo cáo corpus không được dùng làm lời hứa “không còn conflict” hoặc “đã chứng minh đẹp”.

## Tái lập

Corpus thô là dữ liệu nghiên cứu tùy chọn, không nằm trong source ZIP hoặc VSIX. Để tái lập trên máy khác, tạo `artifacts/corpus-downloads/` và `artifacts/corpus/<package-version>/package/`, đều bị Git/VSIX bỏ qua. Lấy đúng các npm version trong manifest với `npm pack --ignore-scripts`; giải nén từng gói vào thư mục tương ứng, giữ LICENSE đi kèm package. Không đưa source thư viện vào extension.

Chạy:

```text
node scripts/audit-corpus.mjs <JavaScript.tmLanguage.json> <typescript.js>
```

Hai đường dẫn lấy từ bản VS Code cài tại máy. Grammar hash được ghi trong kết quả thô khi chạy; manifest ghim hash từng file và tarball. Kết quả thô mới sinh vào `artifacts/corpus-results.json`; CORPUS-1000.md tổng hợp số liệu và local core.js. Không kết luận màu đúng/sai chỉ dựa vào tỷ lệ match giữa hai hệ tokenizer.
