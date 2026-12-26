/**
 * CẤU HÌNH MÓN QUÀ GIÁNG SINH & TẾT
 * Bạn có thể chỉnh sửa trực tiếp file này hoặc dùng nút "Tùy chỉnh" ngay trên trang web.
 */
window.GIFT_CONFIG = {
  senderName: "Anh",
  recipientName: "Em Yêu",
  loveStartDate: "2024-02-14", // Định dạng YYYY-MM-DD
  defaultSeason: "christmas", // "christmas" | "tet"
  introHeadline: "Có một phép màu nhỏ dành riêng cho em",
  introSubtext: "Từ đêm Giáng Sinh se lạnh đến khoảnh khắc Giao Thừa rực rỡ...",

  // 4 món quà ẩn trong không gian Giáng Sinh (gắn quanh cây thông)
  christmasGifts: [
    {
      id: "xmas-star",
      badge: "Ngôi Sao Bắc Đẩu",
      icon: "✦",
      variant: "ornament-gold",
      position: { x: 50, y: 15 },
      title: "Ngôi Sao Dẫn Lối",
      subtitle: "Điều ước đầu tiên mùa Giáng Sinh",
      message:
        "Giữa bầu trời mùa đông rộng lớn, em chính là ngôi sao sáng nhất dẫn lối anh về nhà. Chúc em một mùa Giáng Sinh an lành, trái tim luôn ấm áp và nụ cười mãi rạng rỡ trên môi.",
      promise: "Hứa với em: Mùa đông này và nhiều mùa đông sau nữa, tay anh luôn sẵn sàng sưởi ấm tay em."
    },
    {
      id: "xmas-ornament",
      badge: "Quả Châu Nhung Đỏ",
      icon: "❄",
      variant: "ornament-ruby",
      position: { x: 35, y: 42 },
      title: "Khoảnh Khắc Bên Nhau",
      subtitle: "Kỷ niệm ngọt ngào nhất",
      message:
        "Cảm ơn em vì đã xuất hiện, biến những ngày bình thường nhất của anh trở thành những kỷ niệm đáng nhớ. Chỉ cần đi cạnh em dưới ánh đèn Noel vàng ấm, thế giới ngoài kia có lạnh đến mấy cũng hóa dịu dàng.",
      promise: "Phiếu quà tặng: Một buổi tối hẹn hò dưới ánh nến & món em thích nhất."
    },
    {
      id: "xmas-bell",
      badge: "Chuông Vàng Đêm Thánh",
      icon: "🔔",
      variant: "ornament-pearl",
      position: { x: 64, y: 50 },
      title: "Thanh Âm Hạnh Phúc",
      subtitle: "Gửi cô gái anh thương",
      message:
        "Mỗi khi tiếng chuông Giáng Sinh ngân lên, điều anh cầu nguyện không phải cho riêng mình, mà là mong em luôn bình an, ít muộn phiền và luôn cảm nhận được rằng có một người thương em rất nhiều.",
      promise: "Đặc quyền: 100 cái ôm thật chặt bất cứ khi nào em thấy mệt mỏi."
    },
    {
      id: "xmas-box",
      badge: "Hộp Quà Dưới Gốc Thông",
      icon: "🎁",
      variant: "giftbox-mini",
      position: { x: 30, y: 74 },
      title: "Món Quà Bất Ngờ",
      subtitle: "Từ Giáng Sinh sang Năm Mới",
      message:
        "Món quà lớn nhất mà cuộc đời tặng cho anh chính là em. Đừng chỉ mở hộp quà này thôi nhé — hãy chuyển sang không gian Tết Xuân để khám phá tiếp những điều bí mật anh giấu trên cành đào!",
      promise: "Gợi ý: Hãy thử chạm nút 'Xuân Tết Sum Vầy' ở phía trên để đón pháo hoa cùng anh."
    }
  ],

  // 4 món quà ẩn trong không gian Tết Xuân (gắn trên cành đào & mai vàng)
  tetGifts: [
    {
      id: "tet-lixi",
      badge: "Bao Lì Xì Đỏ Thắm",
      icon: "🧧",
      variant: "envelope-red",
      position: { x: 34, y: 34 },
      title: "Lì Xì Đầu Năm Cho Em",
      subtitle: "Tài lộc & An yên trọn năm",
      message:
        "Năm mới sang, anh không chỉ lì xì em may mắn và bình an, mà còn gửi trọn cả trái tim và sự kiên nhẫn của mình vào năm mới này để thương em nhiều hơn hôm qua.",
      promise: "Lộc đầu xuân: Một chuyến du xuân cùng nhau đến nơi em muốn đi."
    },
    {
      id: "tet-lantern",
      badge: "Đèn Lồng Giao Thừa",
      icon: "🏮",
      variant: "lantern-gold",
      position: { x: 66, y: 30 },
      title: "Ánh Sáng Đêm Giao Thừa",
      subtitle: "Phút chuyển giao thiêng liêng",
      message:
        "Khoảnh khắc pháo hoa nở rộ trên bầu trời đêm Giao Thừa, anh chỉ muốn nắm chặt tay em và nói: Cảm ơn vì đã đi cùng anh qua năm cũ, và xin hãy tiếp tục đồng hành cùng anh trong năm mới nhé!",
      promise: "Ước hẹn Giao Thừa: Dù bận rộn thế nào, năm mới vẫn luôn dành thời gian trọn vẹn cho nhau."
    },
    {
      id: "tet-fortune",
      badge: "Quẻ Xuân May Mắn",
      icon: "🌸",
      variant: "blossom-tag",
      position: { x: 41, y: 58 },
      title: "Quẻ Bói Tình Duyên: Đại Cát",
      subtitle: "Lời tiên tri cho năm Đinh Mùi",
      message:
        "Quẻ nói rằng: Năm nay tình cảm hai ta tựa hoa đào gặp nắng xuân, càng ngày càng thắm thiết, mọi hiểu lầm đều hóa hư không, chỉ còn lại tiếng cười và sự thấu hiểu.",
      promise: "Thần chú năm mới: 'Có anh ở đây rồi, mọi chuyện cứ để anh lo cùng em.'"
    },
    {
      id: "tet-key",
      badge: "Túi Gấm Sum Vầy",
      icon: "✨",
      variant: "pouch-gold",
      position: { x: 62, y: 66 },
      title: "Chìa Khóa Của Năm Mới",
      subtitle: "Mở ra hành trình mới bên nhau",
      message:
        "Một năm có 365 ngày, điều tuyệt vời nhất là mỗi sáng thức dậy đều biết có em trong cuộc đời. Chúc em một năm mới rực rỡ như pháo hoa, dịu dàng như nắng xuân và hạnh phúc trọn vẹn bên anh.",
      promise: "Hãy mở khóa bức thư bí mật cuối cùng sau khi thu thập đủ 8 điều ước nhé!"
    }
  ],

  // Bức thư bí mật cuối cùng (mở khóa khi đã xem đủ các món quà hoặc nhấn vào phong ấn)
  finalLetter: {
    title: "Gửi Người Anh Thương Nhất,",
    salutation: "Em yêu thương mến,",
    paragraphs: [
      "Vậy là một năm nữa lại khép lại, đưa chúng ta đi từ ánh đèn lung linh của đêm Giáng Sinh đến sắc đào thắm dịu dàng của những ngày Tết cận kề.",
      "Anh làm món quà nhỏ này để nhắc em nhớ rằng: dù thời gian có trôi qua bao nhiêu ngày, giờ, phút, giây đi nữa, cảm giác rung động khi nhìn thấy em cười vẫn nguyên vẹn như ngày đầu tiên.",
      "Chúc em một mùa Giáng Sinh thật ấm áp và một năm mới Đinh Mùi thật nhiều sức khỏe, may mắn, bình an. Cảm ơn em vì đã là nhà, là bình yên và là điều đẹp đẽ nhất của anh."
    ],
    closing: "Mãi thương em,",
    signature: "Của riêng em ❤️"
  }
};
