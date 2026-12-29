export const TruthOrDareEngine = (() => {
  const TOPICS = [
    { id: 'friends', name: 'Bạn bè & Hội nhóm', shortName: 'Bạn bè', emoji: '👥', color: '#1E6B58' },
    { id: 'couple', name: 'Cặp đôi & Crush', shortName: 'Cặp đôi', emoji: '💞', color: '#B5422E' },
    { id: 'deep', name: 'Tâm sự sâu lắng', shortName: 'Tâm sự', emoji: '🌙', color: '#3F5C7A' },
    { id: 'party', name: 'Tiệc tùng & Lầy lội', shortName: 'Tiệc tùng', emoji: '🎉', color: '#B7832B' },
    { id: 'family', name: 'Gia đình ấm áp', shortName: 'Gia đình', emoji: '🏡', color: '#6E7A38' },
    { id: 'work', name: 'Công sở & Học đường', shortName: 'Công sở', emoji: '📚', color: '#8C4E32' }
  ];

  const INTENSITIES = ['chill', 'fun', 'bold'];

  const RAW_PROMPTS = {
    friends: {
      truth: [
        // chill (5)
        ['chill', 'Ấn tượng đầu tiên của bạn về người ngồi bên trái mình là gì?'],
        ['chill', 'Trong nhóm này, ai là người bạn sẽ gọi đầu tiên lúc 1 giờ sáng khi buồn?'],
        ['chill', 'Kỷ niệm chung nào với hội bạn khiến bạn nhớ mãi không quên?'],
        ['chill', 'Nếu cả nhóm cùng đi du lịch 3 ngày, bạn muốn chọn điểm đến nào nhất?'],
        ['chill', 'Ai trong nhóm có gu ăn uống hoặc gu chọn quán nước hợp bạn nhất?'],
        // fun (6)
        ['fun', 'Lần gần nhất bạn nói "đang trên đường tới" khi vẫn còn ở nhà là khi nào?'],
        ['fun', 'Ai trong nhóm có khả năng "bùng kèo" vào phút chót cao nhất?'],
        ['fun', 'Tin nhắn hoặc bức ảnh hài hước nhất về bản thân mà bạn vẫn giấu trong máy là gì?'],
        ['fun', 'Có lần nào bạn giả vờ quên điện thoại để khỏi phải trả lời tin nhắn nhóm chưa?'],
        ['fun', 'Trong bàn này, ai mà đi lạc ở trung tâm thương mại chắc chắn sẽ gọi điện kêu cứu đầu tiên?'],
        ['fun', 'Món ăn hoặc quán ăn nào cả nhóm khen ngon nhưng riêng bạn thấy… bình thường thôi?'],
        // bold (5)
        ['bold', 'Có bí mật nhỏ nào bạn từng giấu cả hội suốt hơn 1 năm mà giờ dám bật mí không?'],
        ['bold', 'Nếu bắt buộc phải trao đổi điện thoại 5 phút với 1 người ở đây, bạn lo nhất ai?'],
        ['bold', 'Bạn từng hiểu lầm hoặc hơi giận ai trong nhóm vì một chuyện rất vặt vãnh chưa?'],
        ['bold', 'Nói thật nhé: lần cuối bạn tiêu tiền quá tay vì sĩ diện với bạn bè là mua gì?'],
        ['bold', 'Nếu được hoán đổi cuộc sống 1 ngày với một người trong vòng này, bạn chọn ai và vì sao?']
      ],
      dare: [
        // chill (5)
        ['chill', 'Dành 30 giây khen mỗi người ngồi cạnh bạn ít nhất 1 điểm thật dễ thương.', 30],
        ['chill', 'Kể một câu chuyện vui ngắn trong 20 giây sao cho ít nhất 1 người bật cười.', 20],
        ['chill', 'Chọn 1 bài hát gợi nhớ tuổi học trò và ngân nga đúng 1 câu điệp khúc.'],
        ['chill', 'Tạo 1 kiểu bắt tay "độc quyền" với người ngồi đối diện bạn.'],
        ['chill', 'Nhắc lại tên đầy đủ và 1 sở thích của 3 người chơi ngồi gần bạn nhất.'],
        // fun (6)
        ['fun', 'Gọi tên 5 món ăn vặt đường phố Việt Nam trong vòng 10 giây không được vấp.', 15],
        ['fun', 'Đọc lại tin nhắn gần nhất trong nhóm chat của hội bằng giọng MC thời sự.', 20],
        ['fun', 'Bắt chước dáng đi hoặc câu cửa miệng quen thuộc nhất của một người trong bàn (cả nhóm đoán!).'],
        ['fun', 'Cả nhóm chọn 1 từ khóa bất kỳ, bạn phải chế ngay 1 câu thơ lục bát có từ đó.'],
        ['fun', 'Nhìn thẳng vào người ngồi bên phải và giữ nguyên mặt nghiêm túc trong 15 giây.', 15],
        ['fun', 'Đổi vị trí chỗ ngồi với người đang dẫn đầu bảng điểm và cúi chào thật trịnh trọng.'],
        // bold (5)
        ['bold', 'Mở lịch sử tìm kiếm gần nhất (hoặc ghi chú vui) và đọc to dòng đầu tiên bạn thấy!'],
        ['bold', 'Để người đối diện chọn 1 sticker thật lầy lội gửi vào nhóm chat bạn thân mà không giải thích.'],
        ['bold', 'Tạo 1 video ngắn hoặc dáng chụp "selfie thảm họa" cho cả nhóm cùng ngắm trong 5 giây.'],
        ['bold', 'Gọi điện hoặc gửi voice 5 giây cho 1 người bạn thân ngoài bàn nói: "Hôm nay tự dưng nhớ mày ghê!"'],
        ['bold', 'Hát một câu cải lương hoặc rap ngẫu hứng khen người đang giữ lá bài thách này!', 20]
      ]
    },
    couple: {
      truth: [
        // chill (5)
        ['chill', 'Hành động nhỏ nhặt nào của đối phương hoặc crush dễ làm tim bạn rung rinh nhất?'],
        ['chill', 'Buổi hẹn hò lý tưởng nhất với bạn trông như thế nào?'],
        ['chill', 'Bạn thuộc team thích nắm tay dạo phố, đi cà phê trò chuyện hay xem phim tại nhà?'],
        ['chill', 'Câu khen nào khiến bạn vui âm ỉ suốt cả ngày?'],
        ['chill', 'Khoảnh khắc nào gần đây làm bạn cảm thấy mình thật sự được quan tâm?'],
        // fun (6)
        ['fun', 'Ai là người dễ "dỗi nhẹ" hơn nhưng cũng hay làm lành trước?'],
        ['fun', 'Bạn có từng ghen với một nhân vật trong phim hay một người qua đường rất vô lý chưa?'],
        ['fun', 'Lần ngại ngùng "muốn độn thổ" nhất của bạn trước mặt người mình thích là chuyện gì?'],
        ['fun', 'Biệt danh dễ thương hoặc ngốc xít nhất bạn từng đặt cho người thương là gì?'],
        ['fun', 'Giữa việc người ấy quên ngày kỷ niệm và quên mua đúng món ăn bạn thèm, cái nào căng hơn?'],
        ['fun', 'Tật xấu đáng yêu nào của crush hoặc nửa kia khiến bạn vừa buồn cười vừa cưng?'],
        // bold (5)
        ['bold', 'Điều gì ở tình yêu khiến bạn sợ nhất nhưng vẫn sẵn sàng đánh đổi để thử?'],
        ['bold', 'Bạn từng mở lại đoạn tin nhắn cũ với crush để đọc một mình lúc khuya bao giờ chưa?'],
        ['bold', 'Nói thật đi: lần gần nhất bạn thấy rung động bất chợt trước ai đó là khi nào?'],
        ['bold', 'Có điều gì bạn rất muốn nói thẳng với người mình thương nhưng vẫn luôn ngập ngừng?'],
        ['bold', 'Mức độ lãng mạn của bạn tự chấm mấy điểm trên 10, và bằng chứng thuyết phục nhất là gì?']
      ],
      dare: [
        // chill (5)
        ['chill', 'Nói 3 điều bạn trân trọng nhất ở người ngồi đối diện bằng giọng nhẹ nhàng nhất.', 20],
        ['chill', 'Bắn tim kiểu Hàn Quốc và gửi 1 nụ cười thật ấm áp cho cả bàn.'],
        ['chill', 'Chọn 1 bài tình ca Việt bạn thích nhất và đọc 2 câu ca từ như đang đọc thơ.'],
        ['chill', 'Tả mẫu người lý tưởng của bạn chỉ bằng đúng 3 tính từ.'],
        ['chill', 'Dùng tay vẽ một trái tim lên không trung rồi "tặng" nó cho người bạn muốn chúc may mắn.'],
        // fun (6)
        ['fun', 'Thả 1 câu "thính" sến nhất mà bạn biết hướng về người ngồi bên trái.'],
        ['fun', 'Nhìn vào mắt người đối diện trong 15 giây không được phá ra cười!', 15],
        ['fun', 'Giả giọng ngọt ngào của diễn viên phim tình cảm nói: "Hôm nay cậu đẹp quá trời luôn!"'],
        ['fun', 'Khen mái tóc, nụ cười hoặc trang phục của người ngồi cạnh như một nhà thơ thế kỷ 19.'],
        ['fun', 'Gửi 1 emoji đáng yêu nhất trong máy cho chính mình hoặc người chơi bạn chọn kèm lời nhắn vui.'],
        ['fun', 'Chọn 1 cặp đôi trong bàn và đóng vai "MC đám cưới" chúc phúc họ trong 15 giây.', 15],
        // bold (5)
        ['bold', 'Tự bạch 1 lời tỏ tình vụng về nhất mà bạn có thể nghĩ ra ngay lúc này!', 20],
        ['bold', 'Hát 1 câu nhạc tình yêu thật sâu lắng trong khi giữ ánh mắt đắm đuối nhìn trần nhà.', 15],
        ['bold', 'Miêu tả người khiến bạn rung động gần nhất bằng 3 gợi ý (không cần nói tên!).'],
        ['bold', 'Cho phép người bên phải đổi 1 dòng trạng thái vui dễ thương trên tin nhắn nháp của bạn.'],
        ['bold', 'Nắm hờ tay (hoặc chạm nhẹ khuỷu tay) người bên cạnh và nói lời cảm ơn thật chân thành.']
      ]
    },
    deep: {
      truth: [
        // chill (5)
        ['chill', 'Điều nhỏ bé nào trong ngày hôm nay đã khiến bạn thấy nhẹ lòng hơn?'],
        ['chill', 'Nơi chốn nào khiến bạn cảm thấy bình yên và được là chính mình nhất?'],
        ['chill', 'Cuốn sách, bộ phim hoặc bài hát nào đã thay đổi góc nhìn của bạn về cuộc sống?'],
        ['chill', 'Nếu được quay lại an ủi phiên bản của bạn 5 năm trước, bạn sẽ nói câu gì?'],
        ['chill', 'Một thói quen tốt nào bạn đang cố gắng xây dựng trong năm nay?'],
        // fun (6)
        ['fun', 'Nếu được sống chậm lại 1 tháng mà không lo tiền bạc hay công việc, lịch trình của bạn ra sao?'],
        ['fun', 'Nỗi sợ "khó hiểu" nhất thời nhỏ mà lớn lên bạn vẫn còn hơi rùng mình là gì?'],
        ['fun', 'Bạn nghĩ mình là người quyết đoán bằng lý trí hay dễ xiêu lòng theo cảm xúc hơn?'],
        ['fun', 'Kỹ năng kỳ lạ hoặc vô dụng nào bạn lại cực kỳ tự hào vì mình làm rất giỏi?'],
        ['fun', 'Nếu cuộc đời bạn là 1 tựa sách, chương hiện tại sẽ có tên gì?'],
        ['fun', 'Lần cuối bạn khóc vì một bộ phim hoặc mẩu chuyện cảm động là khi nào?'],
        // bold (5)
        ['bold', 'Bài học đắt giá nhất bạn từng học được sau một lần vấp ngã là gì?'],
        ['bold', 'Có lời xin lỗi nào từ quá khứ mà tới giờ bạn vẫn mong có dịp nói ra không?'],
        ['bold', 'Áp lực lớn nhất bạn đang âm thầm gánh vác mà ít người để ý là gì?'],
        ['bold', 'Bạn sợ sự cô đơn giữa đám đông hơn, hay sợ bị mọi người kỳ vọng quá cao hơn?'],
        ['bold', 'Nếu chỉ được giữ lại 1 ký ức duy nhất trong đời, bạn sẽ giữ lại khoảnh khắc nào?']
      ],
      dare: [
        // chill (5)
        ['chill', 'Dành 15 giây nhắm mắt hít thở sâu, sau đó chia sẻ 1 điều bạn biết ơn nhất lúc này.', 15],
        ['chill', 'Nói 1 lời động viên chân thành dành riêng cho người ngồi đối diện bạn.'],
        ['chill', 'Chia sẻ 1 câu châm ngôn sống bạn tâm đắc và kể lý do trong 20 giây.', 20],
        ['chill', 'Hát khẽ hoặc đọc 2 câu thơ khiến bạn thấy lòng dịu lại.'],
        ['chill', 'Kể 1 ước mơ giản dị bạn hy vọng sẽ thực hiện được trước năm sau.'],
        // fun (6)
        ['fun', 'Đặt cho mình 1 "mật danh" tượng trưng cho tính cách hiện tại và giải thích tại sao.'],
        ['fun', 'Ghi âm 1 câu chúc "Bạn đã làm rất tốt rồi!" rồi phát lại cho cả nhóm nghe.'],
        ['fun', 'Diễn tả cảm xúc cả tuần qua của bạn chỉ bằng 3 biểu cảm khuôn mặt liên tiếp.'],
        ['fun', 'Chọn 1 đồ vật bất kỳ trên bàn và biến nó thành câu chuyện truyền cảm hứng trong 15 giây.', 15],
        ['fun', 'Tự khen chính mình 3 câu thật to không được cười trừ hay ngượng ngùng!'],
        ['fun', 'Cả bàn cùng im lặng 10 giây lắng nghe tiếng động xung quanh rồi đoán thứ gì xa nhất.', 15],
        // bold (5)
        ['bold', 'Mở lòng kể về 1 khoảnh khắc bạn từng muốn bỏ cuộc nhưng cuối cùng đã vượt qua.'],
        ['bold', 'Chọn 1 người trong phòng và nói điều bạn luôn nể phục họ mà trước giờ chưa kịp nói.'],
        ['bold', 'Nếu bạn có thể đặt 1 câu hỏi thật sâu cho bất kỳ ai trong bàn, hãy hỏi ngay bây giờ!'],
        ['bold', 'Bỏ điện thoại xuống (úp mặt màn hình) cho đến hết 2 vòng tiếp theo để toàn tâm trò chuyện.'],
        ['bold', 'Chia sẻ một điều bạn muốn buông bỏ trước khi bước sang tháng mới.']
      ]
    },
    party: {
      truth: [
        // chill (5)
        ['chill', 'Bản nhạc "tủ" mà cứ bật lên là bạn không thể ngồi yên là bài gì?'],
        ['chill', 'Đồ ăn vặt nào cứ có trên bàn tiệc là bạn sẽ ăn hết đầu tiên?'],
        ['chill', 'Bạn thích quẩy hết mình tới khuya hay ngồi cười tán gẫu ở góc phòng hơn?'],
        ['chill', 'Kỷ niệm buổi tiệc hoặc tụ tập vui nhất của bạn từ đầu năm tới giờ là ở đâu?'],
        ['chill', 'Nếu phải đặt tên cho năng lượng của mình hôm nay, bạn sẽ đặt tên gì?'],
        // fun (6)
        ['fun', 'Pha "quê xệ" hài hước nhất của bạn ở chỗ đông người là chuyện gì?'],
        ['fun', 'Ai trong bàn này có khả năng lên sân khấu hát karaoke giành micro số 1?'],
        ['fun', 'Bạn có từng hát sai lời 1 bài hit suốt nhiều năm mới phát hiện ra chưa?'],
        ['fun', 'Bộ đồ kỳ quặc nhất bạn từng mặc ra ngoài vì… quá lười thay là bộ nào?'],
        ['fun', 'Món quà "bá đạo" hoặc khó đỡ nhất bạn từng nhận được trong tiệc sinh nhật là gì?'],
        ['fun', 'Nếu cả bàn tham gia game show truyền hình, ai sẽ là người đầu tiên… bị loại vì cười quá nhiều?'],
        // bold (5)
        ['bold', 'Lần "bung xõa" lầy lội nhất mà bạn vẫn nhớ từng chi tiết hài hước là tối nào?'],
        ['bold', 'Đã bao giờ bạn nhận nhầm người lạ là bạn mình rồi đập vai thật mạnh chưa? Kể ngay!'],
        ['bold', 'Nếu cả nhóm lập ban nhạc hài, bạn tự nhận mình đóng vai trò "phá game" nào?'],
        ['bold', 'Điều điên rồ vui nhộn nhất bạn từng làm chỉ vì bị bạn bè thách thức là gì?'],
        ['bold', 'Chấm điểm độ "chịu chơi" của từng người ngồi cạnh bạn trong vòng 10 giây!', 15]
      ],
      dare: [
        // chill (5)
        ['chill', 'Khởi xướng một tràng pháo tay cổ vũ cả bàn theo nhịp 1-2, 1-2-3 thật sung!', 15],
        ['chill', 'Chụp 1 kiểu ảnh giả bộ cầm ly nâng chúc mừng với người ngồi đối diện.'],
        ['chill', 'Nhún vai theo điệu nhạc tưởng tượng trong 10 giây thật tự nhiên.', 15],
        ['chill', 'Hô khẩu hiệu mở màn cho vòng tiếp theo như một hoạt náo viên chuyên nghiệp.'],
        ['chill', 'Làm dáng "siêu anh hùng hạ cánh" ngay tại chỗ và giữ 5 giây.'],
        // fun (6)
        ['fun', 'Tự beatbox hoặc ngân giai điệu 1 bài nhạc dance cho cả nhóm vỗ tay theo!', 15],
        ['fun', 'Diễn lại 1 cảnh phim hành động kịch tính bằng chế độ tua chậm (slow-motion) trong 15 giây.', 15],
        ['fun', 'Nói câu "Mình tỉnh táo nhất bàn này!" bằng giọng say buồn ngủ 3 lần liền.'],
        ['fun', 'Đi catwalk vòng quanh hoặc lắc lư sang phải sang trái như đang trên sàn diễn thời trang!', 15],
        ['fun', 'Kể một câu chuyện cười cụt ngủn nhưng phải diễn đạt nghiêm túc như đang phát biểu giải Nobel.'],
        ['fun', 'Bật giọng bình luận viên bóng đá tường thuật khoảnh khắc ai đó đang cầm ly nước trên bàn.', 20],
        // bold (5)
        ['bold', 'Trình diễn 1 điệu nhảy "thương hiệu cá nhân" (càng lầy càng tốt!) trong 15 giây.', 15],
        ['bold', 'Hát 1 câu nhạc thiếu nhi (như Con Cò Bé Bé) theo phong cách rock hoặc opera!', 20],
        ['bold', 'Giữ nguyên khuôn mặt "mếu sắp khóc" hoặc "há hốc bất ngờ" cho tới khi người tiếp theo quay chai.', 20],
        ['bold', 'Đọc 1 đoạn quảng cáo kem đánh răng hoặc nước mắm bằng giọng diễn viên Hàn Quốc đầy cảm xúc!', 20],
        ['bold', 'Để người ngồi đối diện sáng tác 1 khẩu hiệu vui để bạn hô thật vang trước cả bàn!']
      ]
    },
    family: {
      truth: [
        // chill (5)
        ['chill', 'Món ăn nhà nấu nào khiến bạn cứ ngửi mùi thôi là thấy nhớ nhà da diết?'],
        ['chill', 'Kỷ niệm Tết đoàn viên nào khiến bạn thấy ấm lòng nhất mỗi khi nhớ lại?'],
        ['chill', 'Ai trong gia đình là người bạn giống nhất về tính cách hoặc thói quen sinh hoạt?'],
        ['chill', 'Câu nói quen thuộc nào của bố mẹ ngày nhỏ khiến bạn giờ hay tự buột miệng nói lại?'],
        ['chill', 'Hoạt động cuối tuần nào cả nhà làm cùng nhau mà bạn thích nhất?'],
        // fun (6)
        ['fun', 'Hồi nhỏ bạn từng làm vỡ món đồ gì trong nhà rồi lén đổ thừa cho mèo hoặc gió chưa?'],
        ['fun', 'Trò nghịch ngợm "đi vào lịch sử" nhất của bạn và anh/chị/em trong nhà là trò gì?'],
        ['fun', 'Món ăn nào hồi bé bạn ghét cay ghét đắng nhưng lớn lên lại mê mẩn?'],
        ['fun', 'Ai trong gia đình là người nấu ăn ngon nhất, và ai… chỉ giỏi phụ nếm?'],
        ['fun', 'Lần gần nhất bạn bị cả nhà nhắc tên vì thức khuya hoặc ngủ nướng là sáng nào?'],
        ['fun', 'Giấu tiền lì xì hoặc tiết kiệm hồi nhỏ chỗ nào độc đáo nhất mà bạn nghĩ ra?'],
        // bold (5)
        ['bold', 'Có lần nào bạn trốn đi chơi hoặc nói dối chuyện học tập mà giờ mới dám thú nhận không?'],
        ['bold', 'Điều gì ở bố mẹ hoặc người thân mà càng lớn bạn càng thương và hiểu hơn?'],
        ['bold', 'Lần bạn làm người thân tự hào nhất trong ký ức của mình là dịp nào?'],
        ['bold', 'Nếu có 1 điều ước dành cho sức khỏe và niềm vui của cả nhà năm nay, bạn ước gì?'],
        ['bold', 'Bạn có từng cãi nhau to vì chuyện nhỏ với người nhà rồi ngồi hối hận ngay sau đó chưa?']
      ],
      dare: [
        // chill (5)
        ['chill', 'Kể 1 kỷ niệm đáng yêu thời thơ ấu trong vòng 20 giây cho cả nhà cùng cười.', 20],
        ['chill', 'Gửi 1 cái ôm hoặc lời chúc thật ấm tới người ngồi bên cạnh bạn.'],
        ['chill', 'Rót nước hoặc lấy giúp một món đồ nhỏ trên bàn cho người chơi lớn tuổi nhất (hoặc bên phải).'],
        ['chill', 'Nói 3 lý do bạn thích bữa tụ họp gia đình hôm nay.'],
        ['chill', 'Đọc 1 câu ca dao, tục ngữ Việt Nam về gia đình mà bạn nhớ nhất.'],
        // fun (6)
        ['fun', 'Nhại lại câu "lời vàng ý ngọc" kinh điển của bố mẹ khi gọi con dậy đi học!', 15],
        ['fun', 'Đọc ngược bảng chữ cái hoặc đếm lùi từ 20 về 1 thật nhanh không bị vấp.', 15],
        ['fun', 'Hát 1 câu đồng dao tuổi thơ (Chi Chi Chành Chành, Rồng Rắn Lên Mây...).'],
        ['fun', 'Làm mặt "ngây thơ vô tội" giống hệt hồi bé bị hỏi bài cũ không thuộc trong 10 giây.', 15],
        ['fun', 'Gọi đúng tên món ăn yêu thích của 3 người đang ngồi quanh bàn.'],
        ['fun', 'Chúc mừng cả nhà như đang quay clip chúc Tết phát sóng đêm Giao thừa!', 20],
        // bold (5)
        ['bold', 'Gửi 1 tin nhắn ngắn "Con/em thương và biết ơn mọi người nhiều lắm!" cho người thân hoặc nhóm nhà.'],
        ['bold', 'Đứng lên khoanh tay cúi chào kiểu cực lễ phép và nói 1 câu tự nhận lỗi hài hước thời thơ ấu.'],
        ['bold', 'Bắt chước điệu bộ nấu ăn hoặc pha trà quen thuộc của người thân nhất trong nhà!'],
        ['bold', 'Chia sẻ 1 lời hứa nhỏ thiết thực bạn sẽ làm cho gia đình ngay trong tuần này.'],
        ['bold', 'Hát 1 câu hát ru hoặc dân ca quê hương bằng tất cả sự truyền cảm!', 20]
      ]
    },
    work: {
      truth: [
        // chill (5)
        ['chill', 'Giờ giải lao lý tưởng nhất ở văn phòng hoặc lớp học của bạn là làm gì?'],
        ['chill', 'Món đồ uống nào cứu sống tinh thần của bạn mỗi sáng thứ Hai?'],
        ['chill', 'Môn học hoặc đầu việc nào khiến bạn làm mê say quên luôn cả giờ nghỉ?'],
        ['chill', 'Mẹo tập trung làm việc/học bài hiệu quả nhất bạn từng áp dụng là gì?'],
        ['chill', 'Người đồng nghiệp hoặc bạn học nào truyền nhiều năng lượng tích cực cho bạn nhất?'],
        // fun (6)
        ['fun', 'Khoảnh khắc "chạm nóc hài hước" khi quên tắt mic hoặc gửi nhầm sticker vào nhóm công việc/lớp?'],
        ['fun', 'Lần sát deadline "tim đập chân run" nhất của bạn còn lại đúng bao nhiêu phút?'],
        ['fun', 'Bạn có hay gật đầu rất nghiêm túc trong cuộc họp/giờ giảng dù đầu đang nghĩ… trưa ăn gì không?'],
        ['fun', 'Số lượng tab trình duyệt bạn đang mở cùng lúc lúc cao điểm thường là bao nhiêu?'],
        ['fun', 'Câu viện cớ kinh điển nhất bạn từng dùng khi lỡ ngủ quên không kịp giờ sáng?'],
        ['fun', 'Nếu được bỏ đi 1 thói quen khó chịu nhất của cuộc sống công sở/học đường, bạn bỏ gì?'],
        // bold (5)
        ['bold', 'Bạn từng lỡ "chấm điểm thầm" một buổi họp dài lê thê là hoàn toàn có thể gửi bằng 1 email chưa?'],
        ['bold', 'Sai lầm ngớ ngẩn nhất trong bài tập hoặc dự án đầu tiên của bạn là gì?'],
        ['bold', 'Có mục tiêu sự nghiệp hoặc học tập nào bạn đang ấp ủ mà chưa dám kể ai không?'],
        ['bold', 'Thật lòng đi: nếu trúng số độc đắc ngay sáng mai, bạn còn đi làm/đi học ngày kia không?'],
        ['bold', 'Bạn thuộc hệ "cày sớm ngủ sớm" hay "chờ nước đến chân mới nhảy phi thường"?']
      ],
      dare: [
        // chill (5)
        ['chill', 'Tặng 1 tràng pháo tay và lời khen công tâm cho sự chăm chỉ của người ngồi bên trái.'],
        ['chill', 'Đứng dậy vươn vai giãn cơ cùng cả bàn trong 15 giây cho đỡ mỏi lưng!', 15],
        ['chill', 'Chia sẻ 1 ứng dụng hoặc mẹo nhỏ cực hữu ích khi học tập/làm việc.'],
        ['chill', 'Tóm tắt cả ngày hôm nay của bạn chỉ trong đúng 5 từ ngắn gọn!'],
        ['chill', 'Nói câu "Mình xứng đáng được nghỉ ngơi!" bằng giọng thật tự hào.'],
        // fun (6)
        ['fun', 'Thuyết trình nghiêm túc trong 20 giây về chủ đề: "Tại sao nên ngủ trưa đủ giấc!"', 20],
        ['fun', 'Gõ bàn phím tưởng tượng thật tốc độ và làm mặt siêu căng thẳng như hacker trong 15 giây.', 15],
        ['fun', 'Chế 1 slogan "cà phê/trà sữa" bá đạo dành cho dân chạy deadline!', 15],
        ['fun', 'Diễn lại cảnh sếp hoặc thầy cô gọi đúng tên mình khi mình đang mơ màng.', 15],
        ['fun', 'Đọc to 1 câu khẩu hiệu tiếng Việt văn phòng ("Chốt đơn!", "Để em check lại nha!") bằng 3 tông giọng khác nhau.'],
        ['fun', 'Tự giới thiệu bản thân như ứng viên phỏng vấn cực kỳ lầy lội trong 20 giây.', 20],
        // bold (5)
        ['bold', 'Đóng vai MC lễ trao giải "Chiến thần Deadline", trịnh trọng trao giải thưởng tưởng tượng cho người bên cạnh!'],
        ['bold', 'Thú nhận 1 thói quen trì hoãn đáng xấu hổ nhất của bạn kèm kế hoạch sửa đổi ngay tuần này.'],
        ['bold', 'Tạo dáng "bức ảnh thẻ/CV nghiêm túc nhất cuộc đời" và giữ nguyên không chớp mắt 10 giây.', 15],
        ['bold', 'Hát 1 câu hát cổ vũ tinh thần "không bỏ cuộc!" theo nhịp gõ bàn của cả nhóm.', 20],
        ['bold', 'Hẹn giờ/đặt cam kết nhỏ trước cả bàn về 1 việc bạn sẽ hoàn tất trong ngày mai!']
      ]
    }
  };

  function buildCards() {
    const out = [];
    for (const topicObj of TOPICS) {
      const group = RAW_PROMPTS[topicObj.id];
      if (!group) continue;
      for (const type of ['truth', 'dare']) {
        const list = group[type] || [];
        list.forEach((entry, idx) => {
          const intensity = entry[0];
          const text = entry[1];
          const timerSec = entry.length > 2 ? entry[2] : (type === 'dare' ? 30 : 0);
          out.push({
            id: `tod_${topicObj.id}_${type === 'truth' ? 't' : 'd'}_${String(idx + 1).padStart(2, '0')}`,
            topic: topicObj.id,
            type,
            intensity,
            text,
            timerSec
          });
        });
      }
    }
    return out;
  }

  const CARDS = buildCards();

  const PENALTIES = [
    { id: 'pen_01', text: 'Uống 1 ngụm nước lọc hoặc nước chanh thật chậm rồi gật gù khen ngon.' },
    { id: 'pen_02', text: 'Hát 1 câu dân ca hoặc nhạc thiếu nhi theo tông cao nhất bạn có thể.' },
    { id: 'pen_03', text: 'Giữ nguyên nụ cười tươi rói không nói gì trong suốt 15 giây.' },
    { id: 'pen_04', text: 'Khen người ngồi bên cạnh 3 câu thật lòng bằng giọng phát thanh viên.' },
    { id: 'pen_05', text: 'Tạo dáng "người mẫu bìa tạp chí" thật tự tin trong 10 giây.' },
    { id: 'pen_06', text: 'Nói câu "Vòng sau mình sẽ cực kỳ dũng cảm!" bằng 3 giọng khác nhau.' },
    { id: 'pen_07', text: 'Tự bật mí 1 điểm dễ thương nhất của bản thân mà ít người để ý.' },
    { id: 'pen_08', text: 'Vỗ tay chúc mừng người vừa hoàn thành thử thách theo kiểu trao giải Oscar.' },
    { id: 'pen_09', text: 'Đọc ngược (từ phải qua trái) tên của 3 người chơi trong phòng.' },
    { id: 'pen_10', text: 'Nhún nhảy vui vẻ theo nhịp vỗ tay của cả nhóm trong 10 giây.' },
    { id: 'pen_11', text: 'Phát biểu 1 câu chúc cả nhóm chơi vui theo phong cách phim cổ trang!' },
    { id: 'pen_12', text: 'Nhận 1 biệt danh dễ thương do cả bàn đặt và dùng trong 3 vòng tiếp theo!' }
  ];

  const DEFAULT_AVATARS = ['🪷', '🦊', '🐯', '🐼', '🐸', '🦋', '🍀', '🌻', '🍉', '⭐'];

  function pickRng(rng) {
    return typeof rng === 'function' ? rng : Math.random;
  }

  function cloneState(state) {
    if (!state) return null;
    return {
      phase: state.phase,
      topic: state.topic,
      intensity: state.intensity,
      players: state.players.map((p) => ({ ...p })),
      currentPlayerIdx: state.currentPlayerIdx,
      lastPlayerIdx: state.lastPlayerIdx,
      currentCard: state.currentCard ? { ...state.currentCard } : null,
      currentPenalty: state.currentPenalty ? { ...state.currentPenalty } : null,
      lastPenaltyId: state.lastPenaltyId || null,
      usedIds: Array.isArray(state.usedIds) ? state.usedIds.slice() : [],
      round: state.round,
      spinSeq: state.spinSeq,
      cardSeq: state.cardSeq,
      history: Array.isArray(state.history) ? state.history.map((h) => ({ ...h })) : []
    };
  }

  function normalizeTopic(topic) {
    if (!topic || topic === 'all') return 'all';
    return TOPICS.some((t) => t.id === topic) ? topic : 'all';
  }

  function normalizeIntensity(intensity) {
    if (!intensity || intensity === 'all') return 'all';
    return INTENSITIES.includes(intensity) ? intensity : 'all';
  }

  function createInitialState(options = {}) {
    let players = [];
    if (Array.isArray(options.players) && options.players.length >= 2) {
      players = options.players.slice(0, 10).map((p, idx) => ({
        id: String(p.id || `p${idx}`),
        name: String(p.name || `Người ${idx + 1}`),
        avatar: String(p.avatar || DEFAULT_AVATARS[idx % DEFAULT_AVATARS.length]),
        score: Number.isFinite(p.score) ? p.score : 0,
        truths: Number.isFinite(p.truths) ? p.truths : 0,
        dares: Number.isFinite(p.dares) ? p.dares : 0,
        skipped: Number.isFinite(p.skipped) ? p.skipped : 0
      }));
    } else if (Array.isArray(options.playerNames) && options.playerNames.length >= 2) {
      players = options.playerNames.slice(0, 10).map((name, idx) => ({
        id: `p${idx}`,
        name: String(name || `Người ${idx + 1}`),
        avatar: DEFAULT_AVATARS[idx % DEFAULT_AVATARS.length],
        score: 0,
        truths: 0,
        dares: 0,
        skipped: 0
      }));
    } else {
      const parsed = Number(options.playerCount);
      const count = Math.min(10, Math.max(2, Number.isFinite(parsed) ? Math.floor(parsed) : 4));
      for (let i = 0; i < count; i += 1) {
        players.push({
          id: `p${i}`,
          name: `Người ${i + 1}`,
          avatar: DEFAULT_AVATARS[i % DEFAULT_AVATARS.length],
          score: 0,
          truths: 0,
          dares: 0,
          skipped: 0
        });
      }
    }

    return {
      phase: 'idle',
      topic: normalizeTopic(options.topic),
      intensity: normalizeIntensity(options.intensity),
      players,
      currentPlayerIdx: null,
      lastPlayerIdx: null,
      currentCard: null,
      currentPenalty: null,
      lastPenaltyId: null,
      usedIds: [],
      round: 0,
      spinSeq: 0,
      cardSeq: 0,
      history: []
    };
  }

  function getMatchingCards(topic, intensity, type = null) {
    return CARDS.filter((c) => {
      if (topic !== 'all' && c.topic !== topic) return false;
      if (intensity !== 'all' && c.intensity !== intensity) return false;
      if (type && c.type !== type) return false;
      return true;
    });
  }

  function getPoolStats(state) {
    if (!state) {
      return { total: 0, used: 0, remaining: 0, truthTotal: 0, truthRemaining: 0, dareTotal: 0, dareRemaining: 0 };
    }
    const usedSet = new Set(state.usedIds || []);
    const all = getMatchingCards(state.topic, state.intensity, null);
    const truths = all.filter((c) => c.type === 'truth');
    const dares = all.filter((c) => c.type === 'dare');
    const used = all.filter((c) => usedSet.has(c.id)).length;
    const truthRemaining = truths.filter((c) => !usedSet.has(c.id)).length;
    const dareRemaining = dares.filter((c) => !usedSet.has(c.id)).length;
    return {
      total: all.length,
      used,
      remaining: all.length - used,
      truthTotal: truths.length,
      truthRemaining,
      dareTotal: dares.length,
      dareRemaining
    };
  }

  function spinPicker(state, rng) {
    if (!state || !Array.isArray(state.players) || state.players.length === 0) {
      return { ok: false, error: 'Chưa có danh sách người chơi.' };
    }
    const rand = pickRng(rng);
    const next = cloneState(state);
    const n = next.players.length;
    let pickedIdx = 0;

    if (n === 1) {
      pickedIdx = 0;
    } else {
      const candidates = [];
      for (let i = 0; i < n; i += 1) {
        if (i !== next.lastPlayerIdx) candidates.push(i);
      }
      pickedIdx = candidates[Math.floor(rand() * candidates.length)];
    }

    next.currentPlayerIdx = pickedIdx;
    next.lastPlayerIdx = pickedIdx;
    next.currentCard = null;
    next.currentPenalty = null;
    next.phase = 'choosing';
    next.round += 1;
    next.spinSeq += 1;

    return { ok: true, state: next, pickedIdx, player: { ...next.players[pickedIdx] } };
  }

  function drawPrompt(state, type, rng) {
    if (!state) return { ok: false, error: 'Trạng thái chưa sẵn sàng.' };
    if (type !== 'truth' && type !== 'dare') {
      return { ok: false, error: 'Loại lá phải là "truth" hoặc "dare".' };
    }
    const rand = pickRng(rng);
    const next = cloneState(state);
    if (next.currentPlayerIdx === null) {
      next.currentPlayerIdx = 0;
      next.lastPlayerIdx = 0;
    }

    let pool = getMatchingCards(next.topic, next.intensity, type);
    if (pool.length === 0) {
      pool = getMatchingCards(next.topic, 'all', type);
    }
    if (pool.length === 0) {
      pool = getMatchingCards('all', 'all', type);
    }

    const usedSet = new Set(next.usedIds);
    let unused = pool.filter((c) => !usedSet.has(c.id));
    let reshuffled = false;

    if (unused.length === 0) {
      const poolIds = new Set(pool.map((c) => c.id));
      next.usedIds = next.usedIds.filter((id) => !poolIds.has(id));
      unused = pool.slice();
      reshuffled = true;
    }

    const chosen = unused[Math.floor(rand() * unused.length)];
    next.usedIds.push(chosen.id);
    next.currentCard = { ...chosen };
    next.currentPenalty = null;
    next.phase = 'prompt';
    next.cardSeq += 1;

    return { ok: true, state: next, card: { ...chosen }, reshuffled };
  }

  function completePrompt(state) {
    if (!state || !state.currentCard || state.currentPlayerIdx === null) {
      return { ok: false, error: 'Hiện chưa có lá thử thách nào đang mở.' };
    }
    const next = cloneState(state);
    const p = next.players[next.currentPlayerIdx];
    const card = next.currentCard;
    if (p) {
      p.score += 1;
      if (card.type === 'truth') p.truths += 1;
      else p.dares += 1;
      next.history.unshift({
        playerName: p.name,
        type: card.type,
        status: 'done',
        cardText: card.text
      });
      if (next.history.length > 6) next.history.length = 6;
    }
    next.currentCard = null;
    next.currentPenalty = null;
    next.phase = 'idle';
    return { ok: true, state: next };
  }

  function skipWithPenalty(state, rng) {
    if (!state || state.currentPlayerIdx === null) {
      return { ok: false, error: 'Chưa có người chơi được chọn.' };
    }
    const rand = pickRng(rng);
    const next = cloneState(state);
    const p = next.players[next.currentPlayerIdx];
    const candidates = PENALTIES.filter((pen) => pen.id !== next.lastPenaltyId);
    const list = candidates.length > 0 ? candidates : PENALTIES;
    const penalty = { ...list[Math.floor(rand() * list.length)] };

    if (p) {
      p.skipped += 1;
      next.history.unshift({
        playerName: p.name,
        type: next.currentCard?.type || 'dare',
        status: 'skip',
        penaltyText: penalty.text
      });
      if (next.history.length > 6) next.history.length = 6;
    }

    next.currentCard = null;
    next.currentPenalty = penalty;
    next.lastPenaltyId = penalty.id;
    next.phase = 'penalty';
    next.cardSeq += 1;
    return { ok: true, state: next, penalty };
  }

  function setTopic(state, topic) {
    if (!state) return { ok: false, error: 'Trạng thái chưa sẵn sàng.' };
    const next = cloneState(state);
    next.topic = normalizeTopic(topic);
    return { ok: true, state: next };
  }

  function setIntensity(state, intensity) {
    if (!state) return { ok: false, error: 'Trạng thái chưa sẵn sàng.' };
    const next = cloneState(state);
    next.intensity = normalizeIntensity(intensity);
    return { ok: true, state: next };
  }

  function getPlayerView(state, playerId) {
    if (!state) return null;
    const myIndex = state.players.findIndex((p) => p.id === playerId);
    return {
      ...cloneState(state),
      myIndex,
      poolStats: getPoolStats(state)
    };
  }

  return {
    TOPICS,
    CARDS,
    PENALTIES,
    createInitialState,
    cloneState,
    spinPicker,
    drawPrompt,
    completePrompt,
    skipWithPenalty,
    setTopic,
    setIntensity,
    getPoolStats,
    getPlayerView
  };
})();

export const truthordareGame = (() => {
  const PERSONA_IDS = ['scholar', 'heroine', 'detective', 'master', 'traveler', 'tea_master'];
  const SEAT_COLORS = ['#1E6B58', '#B5422E', '#B7832B', '#2F6494', '#6E7A38', '#8C4E32', '#3F5C7A', '#9A5B25', '#4E6E5D', '#A9463A'];
  const EMBLEM_SVG = `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="6" y="6" width="52" height="52" rx="16" fill="#A9463A"/>
      <rect x="11" y="13" width="24" height="34" rx="6" transform="rotate(-11 23 30)" fill="#1E6B58" stroke="#FCF9F3" stroke-width="2"/>
      <circle cx="20" cy="26" r="2.2" fill="#FCF9F3"/>
      <circle cx="26.5" cy="24.6" r="2.2" fill="#FCF9F3"/>
      <path d="M19.5 32 Q24 36 28.5 30.5" stroke="#FCF9F3" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="29" y="16" width="24" height="34" rx="6" transform="rotate(10 41 33)" fill="#FCF9F3" stroke="#DFB054" stroke-width="2.2"/>
      <path d="M35.5 29 L39.5 27.5 M46.5 29.5 L42.5 27" stroke="#A9463A" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M36 37.5 Q41 33 46 39" stroke="#A9463A" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M32 9 L33.5 13 L37.5 14 L33.5 15.5 L32 19.5 L30.5 15.5 L26.5 14 L30.5 13 Z" fill="#F1C96D"/>
    </svg>
  `;

  const BOTTLE_SVG = `
    <svg viewBox="0 0 60 140" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="todBottleGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#175243"/>
          <stop offset="45%" stop-color="#2E8B71"/>
          <stop offset="100%" stop-color="#144438"/>
        </linearGradient>
      </defs>
      <!-- Pointer arrow tip at top (12 o'clock) -->
      <path d="M30 2 L38 14 H22 Z" fill="#DFB054" stroke="#7E5918" stroke-width="1.5" stroke-linejoin="round"/>
      <!-- Cork & neck -->
      <rect x="24" y="16" width="12" height="7" rx="2.5" fill="#B5422E" stroke="#6E2316" stroke-width="1.4"/>
      <rect x="22" y="23" width="16" height="22" rx="4" fill="url(#todBottleGrad)" stroke="#DFB054" stroke-width="1.4"/>
      <!-- Body -->
      <path d="M22 45 C14 52 12 62 12 72 V114 C12 123 19 128 30 128 C41 128 48 123 48 114 V72 C48 62 46 52 38 45 Z" fill="url(#todBottleGrad)" stroke="#DFB054" stroke-width="2"/>
      <!-- Cream ceramic label -->
      <rect x="17" y="68" width="26" height="34" rx="6" fill="#FCF9F3" stroke="#B7832B" stroke-width="1.5"/>
      <circle cx="30" cy="85" r="8" fill="#A9463A" opacity="0.14"/>
      <path d="M30 78 L32.2 83.2 L37.5 83.8 L33.5 87.2 L34.6 92.4 L30 89.6 L25.4 92.4 L26.5 87.2 L22.5 83.8 L27.8 83.2 Z" fill="#B5422E"/>
      <!-- Shine -->
      <path d="M18 58 C17 70 17 95 18 112" stroke="#FCF9F3" stroke-width="2.5" stroke-linecap="round" opacity="0.28"/>
    </svg>
  `;

  const INTENSITY_META = {
    all: { label: 'Mọi mức', short: 'Tất cả', cls: 'is-all' },
    chill: { label: 'Nhẹ nhàng', short: 'Nhẹ', cls: 'is-chill' },
    fun: { label: 'Vui nhộn', short: 'Vui', cls: 'is-fun' },
    bold: { label: 'Lầy lội', short: 'Lầy', cls: 'is-bold' }
  };

  const INTENSITY_ORDER = ['all', 'chill', 'fun', 'bold'];

  const RULES_HTML = `
    <p><strong>Thật Hay Thách</strong> là trò quay chai tiệc tùng với hơn <strong>190 lá bài tiếng Việt</strong> thuộc 6 chủ đề cực vui.</p>
    <ul>
      <li>Chọn <strong>Chủ đề</strong> (Bạn bè, Cặp đôi, Tâm sự, Tiệc tùng, Gia đình, Công sở) và <strong>Độ bạo</strong> (Nhẹ nhàng / Vui nhộn / Lầy lội) ngay trên thanh lọc — đổi tự do bất cứ lúc nào!</li>
      <li>Bấm <strong>Quay chọn người</strong> để chiếc bình trà gốm xoay vòng và chỉ đúng vào người lên sàn (tự tránh lặp lại ngay người vừa rồi).</li>
      <li>Người được chọn quyết định <strong>Nói Thật</strong> (xanh ngọc) hoặc <strong>Nhận Thách</strong> (đỏ son). Lá bài tự lật 3D và không lặp cho tới khi hết bộ!</li>
      <li>Hoàn thành được <strong>+1 điểm</strong>. Nếu chịu thua có thể bấm <strong>Bỏ qua (Chịu phạt)</strong> để nhận 1 hình phạt nhỏ siêu hài và an toàn!</li>
    </ul>
  `;

  function escapeText(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getTopicObj(topicId) {
    return TruthOrDareEngine.TOPICS.find((t) => t.id === topicId) || {
      id: 'all',
      name: 'Tất cả chủ đề',
      shortName: 'Tất cả',
      emoji: '✨',
      color: '#B7832B'
    };
  }

  function mount(container, config = {}, api = {}, savedState = null) {
    const room = api?.room && api.room.isRoom ? api.room : null;
    const isRoom = Boolean(room);
    const isHost = !isRoom || Boolean(room.isHost);

    const rawCount = Number(config?.playerCount);
    const cfgPlayerCount = Math.min(10, Math.max(2, Number.isFinite(rawCount) ? Math.floor(rawCount) : 4));
    const cfgTopic = config?.topic || 'all';
    const cfgIntensity = config?.intensity || 'fun';

    let destroyed = false;
    let state = null;
    let view = null;
    let currentRotation = 0;
    let prevRotation = 0;
    let pendingBottleAnim = false;
    let isSpinning = false;
    let lastSpinSeq = 0;
    let cardFlipped = false;
    let lastCardSeq = 0;
    let showScoreModal = false;
    let spinTimer = null;
    let flipTimer = null;
    let dareInterval = null;
    let dareRemaining = 0;
    let dareRunning = false;
    const playedPile = api?.fx?.cardStack?.createPile?.({
      maxVisible: 18,
      cardWidth: 44,
      cardHeight: 60
    }) || null;
    const dragDetachFns = [];
    let pendingDrop = null;
    let lastHistoryKey = '';
    const unsubs = [];

    function makeRoomPlayers() {
      const list = Array.isArray(room.players) ? room.players.slice(0, 10) : [];
      const out = list.map((p, idx) => ({
        id: p.id,
        name: p.name || `Người ${idx + 1}`,
        avatar: p.avatar || undefined
      }));
      if (out.length === 1) {
        out.push({ id: 'guest_seat_2', name: 'Bạn đồng hành', avatar: '🦊' });
      }
      return out;
    }

    function initFreshState() {
      if (isRoom) {
        return TruthOrDareEngine.createInitialState({
          players: makeRoomPlayers(),
          topic: cfgTopic,
          intensity: cfgIntensity
        });
      }
      const names = [];
      for (let i = 0; i < cfgPlayerCount; i += 1) {
        if (i === 0 && api?.currentUser?.displayName) names.push(api.currentUser.displayName);
        else names.push(`Người ${i + 1}`);
      }
      const base = TruthOrDareEngine.createInitialState({
        playerNames: names,
        topic: cfgTopic,
        intensity: cfgIntensity
      });
      if (api?.currentUser?.avatar && base.players[0]) {
        base.players[0].avatar = api.currentUser.avatar;
      }
      return base;
    }

    // Strict seat ID rule: NEVER pass api.currentUser.id for local engine seats
    function getActiveViewerId() {
      if (isRoom) return room.myId;
      return state?.players?.[0]?.id || 'p0';
    }

    function refreshLocalView() {
      if (!state) return;
      view = TruthOrDareEngine.getPlayerView(state, getActiveViewerId());
    }

    function persistLocal() {
      if (isRoom || !state || !api?.saveState) return;
      api.saveState({ state: TruthOrDareEngine.cloneState(state) });
    }

    function syncRoomViews() {
      if (!isRoom || !isHost || !state) return;
      view = TruthOrDareEngine.getPlayerView(state, room.myId);
      room.broadcastView((peerId) => ({
        kind: 'tod-view',
        payload: TruthOrDareEngine.getPlayerView(state, peerId)
      }));
    }

    function detachCardDrags() {
      while (dragDetachFns.length > 0) {
        const fn = dragDetachFns.pop();
        try {
          if (typeof fn === 'function') fn();
        } catch {
          // ignore
        }
      }
    }

    function todCardToStackSpec(card, ownerName, status = 'done') {
      if (!card) return null;
      const isSkip = status === 'skip';
      const isTruth = card.type === 'truth';
      const tObj = getTopicObj(card.topic);
      const iMeta = INTENSITY_META[card.intensity] || INTENSITY_META.fun;
      return {
        id: `${card.id || 'tod'}_${playedPile ? playedPile.getItems().length : 0}`,
        label: isSkip ? 'BỎ QUA' : (isTruth ? 'NÓI THẬT' : 'NHẬN THÁCH'),
        sublabel: ownerName || tObj.shortName,
        icon: isSkip ? '🍋' : (isTruth ? '💚' : '🔥'),
        badge: isSkip ? 'Phạt' : iMeta.short,
        color: isSkip ? '#C78A1F' : (isTruth ? '#1F9D55' : '#DF2A22'),
        bg: isSkip ? '#FFF3CC' : (isTruth ? '#E6F8EE' : '#FFEDE9'),
        kind: isSkip ? 'penalty' : card.type,
        ownerName: ownerName || ''
      };
    }

    function autoSideScatterDrop(seedOffset = 0) {
      const count = playedPile ? playedPile.getItems().length : 0;
      const idx = count + seedOffset;
      const onRight = idx % 2 === 0;
      const xBase = onRight ? 84 : 16;
      const xJitter = ((idx * 37) % 5) - 2;
      const yBase = 73;
      const yJitter = ((idx * 29) % 9) - 4;
      const rotDeg = ((idx * 23) % 24) - 12;
      return { xPct: xBase + xJitter, yPct: yBase + yJitter, rotDeg };
    }

    function pushTodCardToPile(card, ownerName, status, rawDrop = null) {
      if (!playedPile || !card) return;
      const spec = todCardToStackSpec(card, ownerName, status);
      if (!spec) return;
      playedPile.push(spec, rawDrop || autoSideScatterDrop());
    }

    function historyTopKey(v) {
      const h = v?.history?.[0];
      if (!h) return '';
      return `${h.playerName || ''}:${h.type || ''}:${h.status || ''}:${h.cardText || h.penaltyText || ''}`;
    }

    function clearTimers() {
      if (spinTimer) { clearTimeout(spinTimer); spinTimer = null; }
      if (flipTimer) { clearTimeout(flipTimer); flipTimer = null; }
      if (dareInterval) { clearInterval(dareInterval); dareInterval = null; }
      dareRunning = false;
    }

    function stopDareTimer() {
      if (dareInterval) { clearInterval(dareInterval); dareInterval = null; }
      dareRunning = false;
    }

    function startDareTimer(seconds) {
      stopDareTimer();
      dareRemaining = Math.max(5, Number(seconds) || 15);
      dareRunning = true;
      api?.playSound?.('woodTap');
      render();
      dareInterval = setInterval(() => {
        if (destroyed) {
          stopDareTimer();
          return;
        }
        dareRemaining -= 1;
        if (dareRemaining <= 0) {
          dareRemaining = 0;
          stopDareTimer();
          api?.playSound?.('check');
          api?.vibrate?.([25, 30, 25]);
          api?.showToast?.('⏰ Hết giờ rồi!');
        }
        render();
      }, 1000);
    }

    function triggerSpinAnimation(v) {
      if (!v || v.currentPlayerIdx === null) return;
      const n = Math.max(1, v.players.length);
      const targetAngle = (v.currentPlayerIdx / n) * 360;
      const currentMod = ((currentRotation % 360) + 360) % 360;
      let delta = targetAngle - currentMod;
      if (delta <= 0) delta += 360;
      prevRotation = currentRotation;
      currentRotation += 360 * 3 + delta;
      pendingBottleAnim = true;
      isSpinning = true;
      if (spinTimer) clearTimeout(spinTimer);
      spinTimer = setTimeout(() => {
        spinTimer = null;
        if (destroyed) return;
        isSpinning = false;
        pendingBottleAnim = false;
        prevRotation = currentRotation;
        api?.playSound?.('check');
        api?.vibrate?.(18);
        render();
      }, 1480);
    }

    function triggerCardFlip() {
      cardFlipped = false;
      stopDareTimer();
      dareRemaining = 0;
      if (flipTimer) clearTimeout(flipTimer);
      flipTimer = setTimeout(() => {
        flipTimer = null;
        if (destroyed) return;
        cardFlipped = true;
        const flipper = root.querySelector('.tod-card-3d');
        if (flipper) flipper.classList.add('is-flipped');
        else render();
      }, 80);
    }

    function syncVisualSeqs(v) {
      if (!v) return;
      if (v.spinSeq !== lastSpinSeq) {
        const hadPrev = lastSpinSeq > 0;
        lastSpinSeq = v.spinSeq;
        if (hadPrev || v.phase === 'choosing') {
          triggerSpinAnimation(v);
        }
      }
      if (v.cardSeq !== lastCardSeq) {
        lastCardSeq = v.cardSeq;
        if (v.phase === 'prompt' && v.currentCard) {
          const type = v.currentCard.type;
          const tObj = getTopicObj(v.currentCard.topic);
          api?.fx?.throwCard?.(
            {
              label: type === 'truth' ? 'NÓI THẬT' : 'NHẬN THÁCH',
              sublabel: tObj.shortName,
              color: type === 'truth' ? '#1E6B58' : '#B5422E',
              icon: type === 'truth' ? '💬' : '🔥'
            },
            { from: 'top', action: 'flip' }
          );
        }
        if (v.phase === 'prompt' || v.phase === 'penalty') {
          triggerCardFlip();
        }
      }
    }

    if (isRoom) {
      if (isHost) {
        state = initFreshState();
        view = TruthOrDareEngine.getPlayerView(state, room.myId);
        lastSpinSeq = view.spinSeq;
        lastCardSeq = view.cardSeq;
      } else {
        view = null;
      }
    } else if (
      savedState &&
      savedState.state &&
      Array.isArray(savedState.state.players) &&
      savedState.state.players.length >= 2
    ) {
      state = TruthOrDareEngine.cloneState(savedState.state);
      refreshLocalView();
      lastSpinSeq = view.spinSeq;
      lastCardSeq = view.cardSeq;
      lastHistoryKey = historyTopKey(view);
      if (playedPile && Array.isArray(view.history) && view.history.length > 0) {
        view.history.slice().reverse().forEach((h, i) => {
          pushTodCardToPile(
            { id: `saved_${i}`, type: h.type, topic: view.topic, intensity: view.intensity },
            h.playerName || '',
            h.status === 'skip' ? 'skip' : 'done',
            autoSideScatterDrop(i)
          );
        });
      }
      if (view.currentPlayerIdx !== null) {
        currentRotation = (view.currentPlayerIdx / view.players.length) * 360;
        prevRotation = currentRotation;
      }
      if (view.phase === 'prompt' || view.phase === 'penalty') {
        cardFlipped = true;
      }
    } else {
      state = initFreshState();
      refreshLocalView();
    }

    function applyHostAction(fromId, action) {
      if (!isHost || !state || !action || typeof action !== 'object') return;
      const isActiveOrHost = !isRoom || fromId === room.myId || (state.currentPlayerIdx !== null && state.players[state.currentPlayerIdx]?.id === fromId);

      if (action.type === 'spin') {
        const res = TruthOrDareEngine.spinPicker(state);
        if (!res.ok) return;
        state = res.state;
        stopDareTimer();
        api?.playSound?.('diceRoll');
        api?.vibrate?.(14);
      } else if (action.type === 'draw') {
        if (!isActiveOrHost) {
          return;
        }
        const res = TruthOrDareEngine.drawPrompt(state, action.promptType);
        if (!res.ok) return;
        state = res.state;
        api?.playSound?.('flip');
        api?.vibrate?.(12);
        if (res.reshuffled) {
          api?.showToast?.('Đã chơi hết bộ lọc này — tự động trộn lại bài mới!');
        }
      } else if (action.type === 'complete') {
        if (!isActiveOrHost) return;
        const pName = state.players[state.currentPlayerIdx]?.name || 'Người chơi';
        const finishedCard = state.currentCard ? { ...state.currentCard } : null;
        const res = TruthOrDareEngine.completePrompt(state);
        if (!res.ok) {
          pendingDrop = null;
          return;
        }
        state = res.state;
        const drop = pendingDrop;
        pendingDrop = null;
        if (finishedCard) {
          pushTodCardToPile(finishedCard, pName, 'done', drop);
        }
        stopDareTimer();
        api?.playSound?.('win');
        api?.vibrate?.([16, 25, 16]);
        api?.showToast?.(`🎉 ${pName} hoàn thành (+1 điểm)!`);
      } else if (action.type === 'skip') {
        if (!isActiveOrHost) return;
        const pName = state.players[state.currentPlayerIdx]?.name || 'Người chơi';
        const finishedCard = state.currentCard
          ? { ...state.currentCard }
          : { id: `skip_${state.cardSeq}`, type: 'dare', topic: state.topic, intensity: state.intensity };
        const res = TruthOrDareEngine.skipWithPenalty(state);
        if (!res.ok) {
          pendingDrop = null;
          return;
        }
        state = res.state;
        pendingDrop = null;
        pushTodCardToPile(finishedCard, pName, 'skip', autoSideScatterDrop());
        stopDareTimer();
        api?.playSound?.('capture');
        api?.vibrate?.(22);
      } else if (action.type === 'next') {
        if (!isActiveOrHost) return;
        state = TruthOrDareEngine.cloneState(state);
        state.phase = 'idle';
        state.currentCard = null;
        state.currentPenalty = null;
        stopDareTimer();
        api?.playSound?.('woodTap');
      } else if (action.type === 'setTopic') {
        const res = TruthOrDareEngine.setTopic(state, action.topic);
        if (!res.ok) return;
        state = res.state;
        api?.playSound?.('woodTap');
      } else if (action.type === 'setIntensity') {
        const res = TruthOrDareEngine.setIntensity(state, action.intensity);
        if (!res.ok) return;
        state = res.state;
        api?.playSound?.('woodTap');
      } else if (action.type === 'rename' && !isRoom) {
        const idx = Number(action.idx);
        const clean = String(action.name || '').trim().slice(0, 18);
        if (Number.isInteger(idx) && state.players[idx] && clean) {
          state = TruthOrDareEngine.cloneState(state);
          state.players[idx].name = clean;
        }
      } else {
        return;
      }

      if (isRoom) syncRoomViews();
      else {
        refreshLocalView();
        persistLocal();
      }
      lastHistoryKey = historyTopKey(view);
      syncVisualSeqs(view);
      render();
    }

    function sendOrApply(action) {
      if (isRoom && !isHost) {
        room.sendAction(action);
      } else {
        applyHostAction(isRoom ? room.myId : getActiveViewerId(), action);
      }
    }

    function updateHudFromView(v) {
      if (!v) {
        api?.updateHud?.({
          topPlayer: { name: 'Phòng chờ', avatar: '🍾', score: '—', active: false },
          bottomPlayer: { name: api?.currentUser?.displayName || 'Bạn', avatar: api?.currentUser?.avatar || 'B', score: '—', active: false },
          statusText: 'Đang đồng bộ vòng quay Thật Hay Thách...',
          canUndo: false,
          canHint: false
        });
        return;
      }

      const topScorer = v.players.slice().sort((a, b) => b.score - a.score)[0] || v.players[0];
      const activeP = v.currentPlayerIdx !== null ? v.players[v.currentPlayerIdx] : null;
      const tObj = getTopicObj(v.topic);
      const iMeta = INTENSITY_META[v.intensity] || INTENSITY_META.all;

      let statusText = `Vòng ${v.round || 1} · ${tObj.shortName} · ${iMeta.label}`;
      if (isSpinning) statusText = 'Đang quay chai chọn người...';
      else if (v.phase === 'choosing' && activeP) statusText = `Đến lượt ${activeP.name}: Nói Thật hay Nhận Thách?`;
      else if (v.phase === 'prompt' && activeP) statusText = `${activeP.name} đang thực hiện lá ${v.currentCard?.type === 'truth' ? 'Nói Thật' : 'Nhận Thách'}!`;
      else if (v.phase === 'penalty' && activeP) statusText = `${activeP.name} nhận hình phạt vui!`;

      api?.updateHud?.({
        topPlayer: {
          name: topScorer?.name || 'Dẫn đầu',
          avatar: topScorer?.avatar || '🏆',
          color: '#B7832B',
          score: `${topScorer?.score || 0} đ`,
          active: false,
          capturedHtml: `Còn ${v.poolStats?.remaining || 0}/${v.poolStats?.total || 0} lá`
        },
        bottomPlayer: {
          name: activeP ? activeP.name : 'Sẵn sàng quay',
          avatar: activeP ? activeP.avatar : '🍾',
          color: '#A9463A',
          score: activeP ? `${activeP.score} đ` : `Vòng ${v.round || 1}`,
          active: v.phase !== 'idle',
          capturedHtml: `${tObj.emoji} ${tObj.shortName}`
        },
        statusText,
        canUndo: false,
        canHint: false
      });

      api?.fx?.updateTableSeats?.({
        playerCount: v.players.length,
        mySeatIndex: isRoom && v.myIndex >= 0 ? v.myIndex : 0,
        seats: v.players.map((p, idx) => ({
          id: p.id,
          name: p.name,
          personaId: PERSONA_IDS[idx % PERSONA_IDS.length],
          color: SEAT_COLORS[idx % SEAT_COLORS.length],
          active: v.currentPlayerIdx === idx && v.phase !== 'idle',
          alive: true,
          thinking: isSpinning && v.currentPlayerIdx === idx,
          stash: `⭐ ${p.score} đ`,
          badge: v.currentPlayerIdx === idx && v.phase !== 'idle'
            ? (v.phase === 'prompt' ? (v.currentCard?.type === 'truth' ? 'Thật' : 'Thách') : (v.phase === 'penalty' ? 'Phạt' : 'Lượt'))
            : ''
        }))
      });
    }

    const root = document.createElement('div');
    root.className = 'tod-root';
    container.innerHTML = '';
    container.appendChild(root);

    function render() {
      if (destroyed) return;
      detachCardDrags();
      root.innerHTML = '';

      if (!view) {
        updateHudFromView(null);
        const loading = document.createElement('div');
        loading.className = 'tod-loading';
        loading.textContent = 'Đang chờ chủ phòng mở vòng quay...';
        root.appendChild(loading);
        return;
      }

      const v = view;
      updateHudFromView(v);

      const activeP = v.currentPlayerIdx !== null ? v.players[v.currentPlayerIdx] : null;
      const iMeta = INTENSITY_META[v.intensity] || INTENSITY_META.all;
      const canActOnPrompt =
        !isRoom ||
        isHost ||
        (v.currentPlayerIdx !== null && v.players[v.currentPlayerIdx]?.id === room.myId);

      // 1. Topic Filter Chip Strip (All 6 topics + All)
      const topBar = document.createElement('div');
      topBar.className = 'tod-topbar';

      const topicsStrip = document.createElement('div');
      topicsStrip.className = 'tod-topics';
      const allTopics = [{ id: 'all', shortName: 'Tất cả', emoji: '✨' }, ...TruthOrDareEngine.TOPICS];
      for (const t of allTopics) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `tod-chip${v.topic === t.id ? ' is-active' : ''}`;
        chip.textContent = `${t.emoji} ${t.shortName}`;
        chip.addEventListener('click', () => {
          if (isRoom && !isHost) {
            api?.showToast?.('Chỉ chủ phòng đổi chủ đề được.');
            return;
          }
          sendOrApply({ type: 'setTopic', topic: t.id });
        });
        topicsStrip.appendChild(chip);
      }
      topBar.appendChild(topicsStrip);

      // Intensity pill + Scoreboard toggle
      const metaRow = document.createElement('div');
      metaRow.className = 'tod-meta-row';

      const intBtn = document.createElement('button');
      intBtn.type = 'button';
      intBtn.className = `tod-intensity-btn ${iMeta.cls}`;
      intBtn.textContent = `Độ bạo: ${iMeta.label} ↻`;
      intBtn.addEventListener('click', () => {
        if (isRoom && !isHost) {
          api?.showToast?.('Chỉ chủ phòng đổi mức độ được.');
          return;
        }
        const curIdx = INTENSITY_ORDER.indexOf(v.intensity);
        const nextInt = INTENSITY_ORDER[(curIdx + 1) % INTENSITY_ORDER.length];
        sendOrApply({ type: 'setIntensity', intensity: nextInt });
      });
      metaRow.appendChild(intBtn);

      const poolChip = document.createElement('span');
      poolChip.className = 'tod-pool-badge';
      poolChip.textContent = `${v.poolStats.remaining}/${v.poolStats.total} lá`;
      metaRow.appendChild(poolChip);

      const scoreBtn = document.createElement('button');
      scoreBtn.type = 'button';
      scoreBtn.className = 'tod-score-toggle';
      scoreBtn.textContent = '🏆 Điểm';
      scoreBtn.addEventListener('click', () => {
        showScoreModal = true;
        render();
      });
      metaRow.appendChild(scoreBtn);

      topBar.appendChild(metaRow);
      root.appendChild(topBar);

      // 2. Main Stage (Spinning Bottle OR 3D Flip Card + Persistent 3D Played Stack)
      const stage = document.createElement('div');
      stage.className = 'tod-stage';

      const stackSurface = document.createElement('div');
      stackSurface.className = 'tod-stack-surface cs3d-surface';
      stackSurface.setAttribute('aria-hidden', 'true');
      stage.appendChild(stackSurface);
      if (playedPile && typeof playedPile.renderInto === 'function') {
        playedPile.renderInto(stackSurface);
      }

      if (v.phase === 'prompt' && v.currentCard) {
        const card = v.currentCard;
        const isTruth = card.type === 'truth';
        const cTopic = getTopicObj(card.topic);
        const cInt = INTENSITY_META[card.intensity] || INTENSITY_META.fun;

        const whoBadge = document.createElement('div');
        whoBadge.className = 'tod-spotlight';
        whoBadge.innerHTML = `<span class="tod-spot-avatar">${escapeText(activeP?.avatar || '🎯')}</span><strong>${escapeText(activeP?.name || '')}</strong> · ${isTruth ? 'Nói Thật' : 'Nhận Thách'}`;
        stage.appendChild(whoBadge);

        const scene = document.createElement('div');
        scene.className = `tod-card-scene${canActOnPrompt && api?.fx?.cardStack?.attachDraggableCard ? ' is-draggable' : ''}`;
        const flipper = document.createElement('div');
        flipper.className = `tod-card-3d${cardFlipped ? ' is-flipped' : ''}`;

        const backFace = document.createElement('div');
        backFace.className = 'tod-card-face tod-card-back';
        backFace.innerHTML = `<div class="tod-back-seal">${isTruth ? 'THẬT' : 'THÁCH'}</div><div class="tod-back-sub">Hội Cờ Việt</div>`;

        const frontFace = document.createElement('div');
        frontFace.className = `tod-card-face tod-card-front ${isTruth ? 'is-truth' : 'is-dare'}`;
        frontFace.innerHTML = `
          <div class="tod-card-header">
            <span class="tod-card-kind">${isTruth ? '💚 NÓI THẬT' : '🔥 NHẬN THÁCH'}</span>
            <span class="tod-card-badges">
              <span class="tod-mini-badge">${escapeText(cTopic.emoji)} ${escapeText(cTopic.shortName)}</span>
              <span class="tod-mini-badge ${cInt.cls}">${escapeText(cInt.short)}</span>
            </span>
          </div>
          <div class="tod-card-body">
            <p class="tod-prompt-text">${escapeText(card.text)}</p>
          </div>
          <div class="tod-card-footer"></div>
        `;

        // Optional Dare Countdown Timer (15s / 30s)
        const footer = frontFace.querySelector('.tod-card-footer');
        if (!isTruth) {
          const timerWrap = document.createElement('div');
          timerWrap.className = 'tod-timer-row';
          if (dareRunning) {
            const readout = document.createElement('span');
            readout.className = `tod-timer-readout${dareRemaining <= 5 ? ' is-low' : ''}`;
            readout.textContent = `⏱️ Còn ${dareRemaining}s`;
            const stopBtn = document.createElement('button');
            stopBtn.type = 'button';
            stopBtn.className = 'tod-timer-btn';
            stopBtn.textContent = 'Dừng';
            stopBtn.addEventListener('click', () => {
              if (scene.dataset.wasDragged === '1') return;
              stopDareTimer();
              render();
            });
            timerWrap.appendChild(readout);
            timerWrap.appendChild(stopBtn);
          } else {
            const t15 = document.createElement('button');
            t15.type = 'button';
            t15.className = 'tod-timer-btn';
            t15.textContent = '⏱ 15s';
            t15.addEventListener('click', () => {
              if (scene.dataset.wasDragged === '1') return;
              startDareTimer(15);
            });
            const t30 = document.createElement('button');
            t30.type = 'button';
            t30.className = 'tod-timer-btn';
            t30.textContent = '⏱ 30s';
            t30.addEventListener('click', () => {
              if (scene.dataset.wasDragged === '1') return;
              startDareTimer(30);
            });
            timerWrap.appendChild(t15);
            timerWrap.appendChild(t30);
          }
          footer.appendChild(timerWrap);
        } else {
          footer.innerHTML = `<span class="tod-truth-note">Trả lời thật lòng để nhận +1 điểm nhé!</span>`;
        }

        flipper.appendChild(backFace);
        flipper.appendChild(frontFace);
        scene.appendChild(flipper);
        if (canActOnPrompt && api?.fx?.cardStack?.attachDraggableCard) {
          const detach = api.fx.cardStack.attachDraggableCard(scene, {
            getDropZoneEl: () => stage,
            canDrag: () => !destroyed && canActOnPrompt && cardFlipped && v.phase === 'prompt',
            cardSpec: todCardToStackSpec(card, activeP?.name || '', 'done'),
            onDrop: (dropCoords) => {
              pendingDrop = dropCoords || null;
              sendOrApply({ type: 'complete' });
            },
            onReject: () => api?.playSound?.('woodTap')
          });
          if (typeof detach === 'function') dragDetachFns.push(detach);
        }
        stage.appendChild(scene);
      } else if (v.phase === 'penalty' && v.currentPenalty) {
        const scene = document.createElement('div');
        scene.className = 'tod-card-scene';
        const flipper = document.createElement('div');
        flipper.className = `tod-card-3d${cardFlipped ? ' is-flipped' : ''}`;

        const backFace = document.createElement('div');
        backFace.className = 'tod-card-face tod-card-back is-penalty-back';
        backFace.innerHTML = `<div class="tod-back-seal">PHẠT VUI</div><div class="tod-back-sub">Chịu chơi nhé!</div>`;

        const frontFace = document.createElement('div');
        frontFace.className = 'tod-card-face tod-card-front is-penalty';
        frontFace.innerHTML = `
          <div class="tod-card-header">
            <span class="tod-card-kind">🍋 HÌNH PHẠT NHỎ</span>
            <span class="tod-mini-badge">${escapeText(activeP?.name || '')}</span>
          </div>
          <div class="tod-card-body">
            <p class="tod-prompt-text">${escapeText(v.currentPenalty.text)}</p>
          </div>
          <div class="tod-card-footer">
            <span class="tod-truth-note">Thực hiện vui vẻ cùng cả bàn nhé!</span>
          </div>
        `;
        flipper.appendChild(backFace);
        flipper.appendChild(frontFace);
        scene.appendChild(flipper);
        stage.appendChild(scene);
      } else {
        // Spinning Bottle / Tea-House Compass Arena
        const arena = document.createElement('div');
        arena.className = 'tod-arena';

        const ring = document.createElement('div');
        ring.className = 'tod-wheel';

        const n = v.players.length;
        const radiusPct = n <= 4 ? 41 : n <= 6 ? 42 : 43;
        v.players.forEach((p, idx) => {
          const deg = (idx / n) * 360 - 90;
          const rad = (deg * Math.PI) / 180;
          const left = 50 + radiusPct * Math.cos(rad);
          const top = 50 + radiusPct * Math.sin(rad);
          const isPicked = !isSpinning && v.currentPlayerIdx === idx && v.phase === 'choosing';
          const seat = document.createElement('div');
          seat.className = `tod-seat${isPicked ? ' is-picked' : ''}${n >= 8 ? ' is-compact' : ''}`;
          seat.style.left = `${left.toFixed(2)}%`;
          seat.style.top = `${top.toFixed(2)}%`;
          seat.innerHTML = `
            <span class="tod-seat-avatar">${escapeText(p.avatar)}</span>
            <span class="tod-seat-name">${escapeText(p.name)}</span>
          `;
          ring.appendChild(seat);
        });

        const bottleWrap = document.createElement('div');
        bottleWrap.className = 'tod-bottle-wrap';
        if (pendingBottleAnim) {
          bottleWrap.style.transition = 'none';
          bottleWrap.style.transform = `translate(-50%, -50%) rotate(${prevRotation.toFixed(1)}deg)`;
          bottleWrap.innerHTML = BOTTLE_SVG;
          ring.appendChild(bottleWrap);
          const targetDeg = currentRotation;
          pendingBottleAnim = false;
          requestAnimationFrame(() => {
            if (destroyed || !bottleWrap.isConnected) return;
            void bottleWrap.offsetWidth;
            bottleWrap.style.transition = '';
            bottleWrap.style.transform = `translate(-50%, -50%) rotate(${targetDeg.toFixed(1)}deg)`;
          });
        } else {
          bottleWrap.style.transform = `translate(-50%, -50%) rotate(${currentRotation.toFixed(1)}deg)`;
          bottleWrap.innerHTML = BOTTLE_SVG;
          ring.appendChild(bottleWrap);
        }

        arena.appendChild(ring);
        stage.appendChild(arena);

        // Spotlight under wheel
        const spot = document.createElement('div');
        spot.className = `tod-spotlight${!isSpinning && activeP && v.phase === 'choosing' ? ' is-highlight' : ''}`;
        if (isSpinning) {
          spot.textContent = '🍾 Chiếc bình đang xoay... ai sẽ lên sàn đây?';
        } else if (activeP && v.phase === 'choosing') {
          spot.innerHTML = `<span class="tod-spot-avatar">${escapeText(activeP.avatar)}</span><strong>${escapeText(activeP.name)}</strong> — chọn Thật hay Thách nào!`;
        } else {
          spot.textContent = 'Chạm nút bên dưới để quay chai chọn người chơi!';
        }
        stage.appendChild(spot);
      }

      root.appendChild(stage);

      // 3. Bottom Thumb-Friendly Controls
      const controls = document.createElement('div');
      controls.className = 'tod-controls';

      if (v.phase === 'idle') {
        const spinBtn = document.createElement('button');
        spinBtn.type = 'button';
        spinBtn.className = 'tod-btn is-primary is-wide';
        spinBtn.textContent = isSpinning ? 'Đang quay...' : '🍾 Quay chọn người';
        spinBtn.disabled = isSpinning || (isRoom && !isHost);
        spinBtn.addEventListener('click', () => sendOrApply({ type: 'spin' }));
        controls.appendChild(spinBtn);
      } else if (v.phase === 'choosing') {
        const pair = document.createElement('div');
        pair.className = 'tod-choice-pair';

        const truthBtn = document.createElement('button');
        truthBtn.type = 'button';
        truthBtn.className = 'tod-btn is-truth';
        truthBtn.disabled = isSpinning || !canActOnPrompt;
        truthBtn.innerHTML = `<strong>Nói Thật</strong><span>${v.poolStats.truthRemaining} lá</span>`;
        truthBtn.addEventListener('click', () => sendOrApply({ type: 'draw', promptType: 'truth' }));

        const dareBtn = document.createElement('button');
        dareBtn.type = 'button';
        dareBtn.className = 'tod-btn is-dare';
        dareBtn.disabled = isSpinning || !canActOnPrompt;
        dareBtn.innerHTML = `<strong>Nhận Thách</strong><span>${v.poolStats.dareRemaining} lá</span>`;
        dareBtn.addEventListener('click', () => sendOrApply({ type: 'draw', promptType: 'dare' }));

        pair.appendChild(truthBtn);
        pair.appendChild(dareBtn);
        controls.appendChild(pair);

        if (!isRoom || isHost) {
          const respinBtn = document.createElement('button');
          respinBtn.type = 'button';
          respinBtn.className = 'tod-btn is-ghost is-sm';
          respinBtn.disabled = isSpinning;
          respinBtn.textContent = '↻ Quay lại người khác';
          respinBtn.addEventListener('click', () => sendOrApply({ type: 'spin' }));
          controls.appendChild(respinBtn);
        }
      } else if (v.phase === 'prompt') {
        const doneBtn = document.createElement('button');
        doneBtn.type = 'button';
        doneBtn.className = 'tod-btn is-truth is-wide';
        doneBtn.disabled = !canActOnPrompt;
        doneBtn.textContent = '✓ Hoàn thành (+1 điểm)';
        doneBtn.addEventListener('click', () => {
          pendingDrop = null;
          sendOrApply({ type: 'complete' });
        });
        controls.appendChild(doneBtn);

        const subRow = document.createElement('div');
        subRow.className = 'tod-sub-row';

        const redrawBtn = document.createElement('button');
        redrawBtn.type = 'button';
        redrawBtn.className = 'tod-btn is-secondary';
        redrawBtn.disabled = !canActOnPrompt;
        redrawBtn.textContent = '🔀 Đổi lá khác';
        redrawBtn.addEventListener('click', () => {
          pendingDrop = null;
          sendOrApply({ type: 'draw', promptType: v.currentCard?.type || 'truth' });
        });

        const skipBtn = document.createElement('button');
        skipBtn.type = 'button';
        skipBtn.className = 'tod-btn is-danger-outline';
        skipBtn.disabled = !canActOnPrompt;
        skipBtn.textContent = '🍋 Bỏ qua (Phạt)';
        skipBtn.addEventListener('click', () => {
          pendingDrop = null;
          sendOrApply({ type: 'skip' });
        });

        subRow.appendChild(redrawBtn);
        subRow.appendChild(skipBtn);
        controls.appendChild(subRow);
      } else if (v.phase === 'penalty') {
        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'tod-btn is-primary is-wide';
        nextBtn.disabled = isRoom && !isHost;
        nextBtn.textContent = '🍾 Tiếp tục quay chai';
        nextBtn.addEventListener('click', () => sendOrApply({ type: 'spin' }));
        controls.appendChild(nextBtn);
      }

      root.appendChild(controls);

      // 4. Scoreboard Modal
      if (showScoreModal) {
        const overlay = document.createElement('div');
        overlay.className = 'tod-overlay';
        const card = document.createElement('div');
        card.className = 'tod-modal-card';
        card.innerHTML = `<div class="tod-modal-title">🏆 Bảng Điểm Nhóm</div>`;
        const list = document.createElement('div');
        list.className = 'tod-score-list';

        const sorted = v.players.slice().sort((a, b) => b.score - a.score);
        sorted.forEach((p, idx) => {
          const row = document.createElement('div');
          row.className = 'tod-score-row';
          row.innerHTML = `
            <span class="tod-score-rank">${idx + 1}</span>
            <span class="tod-score-av">${escapeText(p.avatar)}</span>
            <span class="tod-score-info">
              <strong>${escapeText(p.name)}</strong>
              <small>Thật: ${p.truths} · Thách: ${p.dares} · Phạt: ${p.skipped}</small>
            </span>
            <span class="tod-score-pts">${p.score} đ</span>
          `;
          list.appendChild(row);
        });
        card.appendChild(list);

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'tod-btn is-primary is-wide';
        closeBtn.textContent = 'Đóng';
        closeBtn.addEventListener('click', () => {
          showScoreModal = false;
          render();
        });
        card.appendChild(closeBtn);
        overlay.appendChild(card);
        root.appendChild(overlay);
      }
    }

    if (isRoom) {
      if (isHost) {
        unsubs.push(room.onAction((fromId, action) => {
          if (destroyed) return;
          applyHostAction(fromId, action);
        }));
        syncRoomViews();
      } else {
        unsubs.push(room.onView((msg) => {
          if (destroyed) return;
          const payload = msg && msg.kind === 'tod-view' ? msg.payload : msg;
          if (!payload || !Array.isArray(payload.players)) return;
          const prevView = view;
          if (prevView && payload.round < prevView.round) {
            playedPile?.clear?.();
            pendingDrop = null;
            lastHistoryKey = '';
          }
          const newKey = historyTopKey(payload);
          if (!prevView) {
            lastHistoryKey = newKey;
          } else if (newKey && newKey !== lastHistoryKey) {
            const h = payload.history[0];
            const wasMyPrompt = prevView.currentPlayerIdx !== null && prevView.players[prevView.currentPlayerIdx]?.id === room.myId;
            const drop = wasMyPrompt ? pendingDrop : null;
            if (wasMyPrompt) pendingDrop = null;
            pushTodCardToPile(
              { id: `h_${payload.cardSeq}_${payload.round}`, type: h.type, topic: payload.topic, intensity: payload.intensity },
              h.playerName || '',
              h.status === 'skip' ? 'skip' : 'done',
              drop
            );
            lastHistoryKey = newKey;
          }
          view = payload;
          syncVisualSeqs(view);
          render();
        }));
      }
    }

    render();

    return {
      restart() {
        if (isRoom && !isHost) {
          api?.showToast?.('Chỉ chủ phòng mới làm mới được ván.');
          return;
        }
        clearTimers();
        currentRotation = 0;
        prevRotation = 0;
        pendingBottleAnim = false;
        isSpinning = false;
        cardFlipped = false;
        showScoreModal = false;
        pendingDrop = null;
        lastHistoryKey = '';
        playedPile?.clear?.();
        state = initFreshState();
        lastSpinSeq = state.spinSeq;
        lastCardSeq = state.cardSeq;
        if (isRoom) syncRoomViews();
        else {
          refreshLocalView();
          persistLocal();
        }
        api?.playSound?.('flip');
        render();
      },
      destroy() {
        destroyed = true;
        clearTimers();
        detachCardDrags();
        playedPile?.clear?.();
        pendingDrop = null;
        while (unsubs.length > 0) {
          const fn = unsubs.pop();
          try {
            if (typeof fn === 'function') fn();
          } catch {
            // ignore
          }
        }
      }
    };
  }

  return {
    id: 'truthordare',
    name: 'Thật Hay Thách',
    subtitle: 'Quay chai hỏi xoáy, 180+ lá bài nhiều chủ đề',
    category: 'party',
    categories: ['party', 'family'],
    playersLabel: '2–10 người',
    durationLabel: '10–30 phút',
    accentColor: '#A9463A',
    supportsRoom: true,
    minRoomPlayers: 2,
    maxRoomPlayers: 10,
    iconSvg: EMBLEM_SVG,
    rulesHtml: RULES_HTML,
    setupOptions: [
      {
        key: 'playerCount',
        label: 'Số người chơi (1 máy)',
        type: 'segmented',
        defaultValue: '4',
        options: [
          { value: '2', label: '2' },
          { value: '4', label: '4' },
          { value: '6', label: '6' },
          { value: '8', label: '8' }
        ]
      },
      {
        key: 'topic',
        label: 'Chủ đề khởi đầu',
        type: 'segmented',
        defaultValue: 'all',
        options: [
          { value: 'all', label: 'Tất cả' },
          { value: 'friends', label: 'Bạn bè' },
          { value: 'couple', label: 'Cặp đôi' },
          { value: 'party', label: 'Tiệc tùng' }
        ]
      },
      {
        key: 'intensity',
        label: 'Mức độ câu hỏi',
        type: 'segmented',
        defaultValue: 'fun',
        options: [
          { value: 'chill', label: 'Nhẹ nhàng' },
          { value: 'fun', label: 'Vui nhộn' },
          { value: 'bold', label: 'Lầy lội' }
        ]
      }
    ],
    mount
  };
})();
