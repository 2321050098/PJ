// ============================================
// QUẢN LÝ SLIDER/TRÌNH CHIẾU ẢNH
// ============================================

// Biến lưu chỉ mục (vị trí) của slide hiện đang được hiển thị
// Giá trị 0 = slide đầu tiên
let currentIndex = 0;

// Lấy tất cả các phần tử có class "slide" trên trang
// querySelectorAll trả về một danh sách (NodeList) các slide
const slides = document.querySelectorAll(".slide");

/**
 * Hàm chuyển đổi slide (hình ảnh) trong slider
 * @param {number} direction - Hướng chuyển slide (-1: lùi về trước, +1: tiến về sau)
 */
function changeSlide(direction) {
  // Xóa class "active" khỏi slide hiện tại để ẩn nó đi
  slides[currentIndex].classList.remove("active");

  // Tính toán chỉ mục của slide tiếp theo
  // Công thức này đảm bảo khi đến slide cuối sẽ quay về slide đầu (và ngược lại)
  // % là phép chia lấy dư, giúp tạo hiệu ứng vòng tròn
  currentIndex = (currentIndex + direction + slides.length) % slides.length;

  // Thêm class "active" vào slide mới để hiển thị nó
  slides[currentIndex].classList.add("active");
}

// Tự động chuyển slide sau mỗi 10 giây (10000 milliseconds)
// setInterval gọi hàm changeSlide(1) liên tục với khoảng thời gian 10 giây
// direction = 1 nghĩa là chuyển sang slide tiếp theo
setInterval(() => changeSlide(1), 10000);

// ============================================
// XỬ LÝ CLICK VÀO PHIM
// ============================================

// Đợi cho đến khi trang web tải xong hoàn toàn (DOM ready)
// Sau đó mới thực hiện các thao tác với các phần tử trên trang
document.addEventListener('DOMContentLoaded', function () {
  // Tìm tất cả các link phim có href="#"
  // Đây là các link chưa có địa chỉ cụ thể, cần xử lý riêng
  const phimLinks = document.querySelectorAll('a[href="#"]');

  // Duyệt qua từng link phim và thêm sự kiện click
  phimLinks.forEach(link => {
    // Khi click vào link phim
    link.addEventListener('click', function (e) {
      // Ngăn chặn hành vi mặc định của link (không chuyển trang)
      e.preventDefault();

      // Lấy tên phim từ text bên trong thẻ <a>
      // trim() để loại bỏ khoảng trắng thừa ở đầu và cuối
      const tenPhim = this.textContent.trim();

      // Hiển thị modal (cửa sổ popup) chứa video player
      showVideoModal(tenPhim);
    });
  });
});

// ============================================
// MODAL VIDEO PLAYER
// ============================================

/**
 * Hiển thị modal (cửa sổ popup) để phát video
 * @param {string} tenPhim - Tên phim cần phát
 */
function showVideoModal(tenPhim) {
  // Kiểm tra xem modal đã tồn tại trên trang chưa
  let modal = document.getElementById('videoModal');

  // Nếu modal chưa tồn tại, tạo mới modal
  if (!modal) {
    // Tạo phần tử div mới với id="videoModal"
    modal = document.createElement('div');
    modal.id = 'videoModal';
    modal.className = 'video-modal';

    // Tạo HTML bên trong modal, bao gồm:
    // - Nút đóng (X)
    // - Tiêu đề phim
    // - Khung chứa video (iframe)
    modal.innerHTML = `
            <div class="modal-content">
                <span class="close-modal">&times;</span>
                <h2 class="modal-title"></h2>
                <div class="video-container">
                    <iframe id="videoPlayer" src="" frameborder="0" allowfullscreen></iframe>                                                                   
                </div>
            </div>
        `;

    // Thêm modal vào cuối trang web
    document.body.appendChild(modal);

    // Xử lý khi click vào nút đóng (X)
    const closeBtn = modal.querySelector('.close-modal');
    closeBtn.addEventListener('click', closeVideoModal);

    // Xử lý khi click vào vùng ngoài modal (phần tối phía sau)
    // Nếu click vào modal (không phải modal-content) thì đóng modal
    modal.addEventListener('click', function (e) {
      if (e.target === modal) {
        closeVideoModal();
      }
    });

    // Xử lý khi nhấn phím ESC để đóng modal
    document.addEventListener('keydown', function (e) {
      // Kiểm tra nếu nhấn ESC và modal đang hiển thị
      if (e.key === 'Escape' && modal.style.display === 'block') {
        closeVideoModal();
      }
    });
  }

  // Hiển thị modal bằng cách đặt display = 'block'
  modal.style.display = 'block';

  // Cập nhật tiêu đề modal với tên phim
  const title = modal.querySelector('.modal-title');
  title.textContent = tenPhim;

  // Lấy URL video tương ứng với tên phim và đặt vào iframe
  const iframe = document.getElementById('videoPlayer');
  iframe.src = getVideoUrl(tenPhim);

  // Khóa scroll (cuộn) của trang web khi modal mở
  // Ngăn người dùng cuộn trang khi đang xem video
  document.body.style.overflow = 'hidden';
}

/**
 * Đóng modal video và dừng phát video
 */
function closeVideoModal() {
  // Tìm modal trên trang
  const modal = document.getElementById('videoModal');

  // Nếu modal tồn tại
  if (modal) {
    // Ẩn modal bằng cách đặt display = 'none'
    modal.style.display = 'none';

    // Dừng video bằng cách xóa src của iframe
    // Khi xóa src, video sẽ dừng lại ngay lập tức
    const iframe = document.getElementById('videoPlayer');
    iframe.src = '';

    // Khôi phục lại khả năng scroll của trang web
    document.body.style.overflow = '';
  }
}

/**
 * Lấy URL video từ YouTube theo tên phim
 * @param {string} tenPhim - Tên phim cần tìm
 * @returns {string} - URL embed của video YouTube
 */
function getVideoUrl(tenPhim) {
  // Danh sách các video tương ứng với từng tên phim
  // Đây là một object (đối tượng) lưu trữ dạng key-value
  // Key = tên phim, Value = URL embed video YouTube
  const videos = {
    'Tử Dạ Quy': 'https://fptplay.vn/xem-video/tu-da-quy-689c60690df66119217d57af',                                                           
    'Đại Ma Thuật Sư': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    'Nghịch Chiến': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    'SAO Ngoại Truyện': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    'Kẻ Săn Người': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    'Nữ Vệ Sĩ SHERO': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    'Kế Hoạch Báo Thù Của ANALIA': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    'ULTRAMAN OMEGA': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    'Gia Sư Của Tiểu Thư Công Tước': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    'GACHIAKUTA': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    'Kaiju No.8': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    'Bí Mật Của Phù Thủy Tĩnh Lặng': 'https://www.youtube.com/embed/dQw4w9WgXcQ'
  };

  // Trả về URL video tương ứng với tên phim
  // Nếu không tìm thấy tên phim trong danh sách, trả về URL mặc định
  // videos[tenPhim] sẽ tìm kiếm giá trị (URL) dựa trên key (tên phim)
  return videos[tenPhim] || 'https://www.youtube.com/embed/dQw4w9WgXcQ';
}

/**
 * Hàm xử lý khi click nút "Xem ngay" trên slider
 * Được gọi từ HTML thông qua onclick="xemNgay('Tên Phim')"
 * @param {string} tenPhim - Tên phim từ thuộc tính data-phim của slide
 */
function xemNgay(tenPhim) {
  // Gọi hàm hiển thị modal và phát video cho phim được chọn
  showVideoModal(tenPhim);
}