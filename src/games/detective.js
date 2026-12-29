export const DetectiveEngine = (() => {
  const DEDUCTION_FIELDS = ['suspectId', 'weaponId', 'sceneId', 'motiveId'];
  const NOTE_MARKS = ['', 'suspect', 'cleared'];

  const CASES = [
    {
      id: 'c1',
      title: 'Án Mạng Đêm Hội Đèn Lồng',
      subtitle: 'Hội An · Đêm Rằm tháng Tám',
      difficulty: 2,
      timeLabel: '21:30 · Đêm Rằm',
      briefing:
        'Nghệ nhân đèn lồng Lê Trọng Phúc (64 tuổi) được phát hiện gục chết trong Xưởng vẽ lụa đúng lúc gia đình chuẩn bị công bố người thừa kế nghề gia truyền. Cửa hậu khép hờ, nồng mùi dầu tràm lẫn nhựa thông, còn chiếc đèn lồng rồng dát vàng vẫn sáng trên xà gỗ.',
      timeline: [
        { time: '20:30', event: 'Lễ thả hoa đăng khai mạc bên sông Hoài; cả xưởng kéo nhau ra bến xem hội.' },
        { time: '20:55', event: 'Ông Phúc một mình quay lại Xưởng vẽ lụa để cất bản di chúc và mẫu đèn rồng.' },
        { time: '21:10', event: 'Hàng xóm nghe tiếng cãi vã ngắn sau rèm lụa rồi một bình gốm đổ nhẹ xuống nền.' },
        { time: '21:20', event: 'Cầu dao đèn Xưởng vẽ lụa bị gạt tắt đúng 2 phút rồi bật sáng trở lại.' },
        { time: '21:30', event: 'Học trò Minh Khôi bưng ấm trà lên thì phát hiện ông Phúc bất tỉnh cạnh bàn vẽ.' }
      ],
      suspects: [
        {
          id: 'c1_s1',
          name: 'Lê Thanh Hà',
          role: 'Con gái út',
          avatar: '👩',
          alibi: 'Xem thả hoa đăng tại bến sông cùng nhóm du khách từ 20:30 đến 21:15.',
          statement:
            'Ba tôi bảo tối nay sẽ trao tiệm cho người giữ đúng chữ tín. Tôi ra bến thả đèn từ 20:30, có chụp ảnh lưu niệm với khách nước ngoài lúc 21:05.',
          crossExam:
            'Lúc 21:18 tôi ghé sân giếng sau rửa tay và tận mắt thấy anh Quốc Bảo bước vội ra từ Xưởng vẽ lụa, tay phải quấn chặt chiếc khăn lụa chàm.',
          crossExamClueId: 'c1_cl2'
        },
        {
          id: 'c1_s2',
          name: 'Nguyễn Quốc Bảo',
          role: 'Đệ tử cả',
          avatar: '🧑',
          alibi: 'Khai đứng sửa khung tre đèn kéo quân ngoài Sân trước suốt từ 20:45 đến 21:25.',
          statement:
            'Gió thổi xiêu khung đèn rồng nên tôi buộc lại ngoài Sân trước suốt gần một tiếng. Tôi hoàn toàn không bước chân vào Xưởng vẽ lụa đêm nay.',
          crossExam:
            'Vệt muội sáp đen ở tay áo phải của tôi ư? Là do... gió thổi tàn nến! Đâu phải sáp từ công tắc trong Xưởng vẽ lụa! Còn tờ giấy sang tên tiệm... tôi chỉ lỡ tay xé nhầm thôi!',
          crossExamClueId: 'c1_cl5'
        },
        {
          id: 'c1_s3',
          name: 'Trần Minh Khôi',
          role: 'Học việc mới',
          avatar: '👦',
          alibi: 'Đun ấm trà sen trong Gian bếp sau; tay trái bị phồng nhẹ lúc 21:00.',
          statement:
            'Em ở trong bếp canh lửa suốt từ 20:55. Đến 21:30 em bưng khay trà lên bàn vẽ thì thấy thầy nằm bất động, hoảng quá nên gọi mọi người.',
          crossExam:
            'Em thề em chỉ đứng bếp! Mà tầm 21:05 em nghe tiếng anh Bảo bước gấp vào kho dây lụa hỏi lấy cuộn dây cước bện loại chịu lực cao.',
          crossExamClueId: 'c1_cl1'
        },
        {
          id: 'c1_s4',
          name: 'Bà Đặng Thị Mận',
          role: 'Người giữ sổ sách',
          avatar: '👵',
          alibi: 'Khóa cửa kiểm tiền vé hội quán trong Phòng kế toán từ 20:40 đến 21:30.',
          statement:
            'Tiệm làm ăn có lãi đều, tôi khóa cửa kiểm sổ. Chiều nay ông chủ có dặn sáng mai làm giấy sang tên cho cô Hà và gạch tên anh Bảo vì lén bán mẫu đèn ra ngoài.',
          crossExam:
            'Thật lòng tôi thấy anh Bảo rất hậm hực khi biết mình bị loại khỏi danh sách thừa kế. Riêng tôi không nợ nần hay tư thù gì với ông chủ.',
          crossExamClueId: 'c1_cl5'
        },
        {
          id: 'c1_s5',
          name: 'Võ Đức Tài',
          role: 'Thương lái Đà Nẵng',
          avatar: '🧔',
          alibi: 'Ngồi quán cà phê bên kia cầu từ 20:40 đến 21:25, giữ hóa đơn thanh toán 21:22.',
          statement:
            'Tôi sang hỏi mua bản mẫu đèn rồng nhưng ông Phúc từ chối thẳng. Tuy tiếc, tôi quay về quán bờ đối diện và trả tiền lúc 21:22.',
          crossExam:
            'Hai hôm trước có một người trong tiệm gọi lén chào bán bản vẽ giá rẻ — giọng nam khàn đúng chất anh Bảo. Tôi chưa kịp trả tiền thì án mạng xảy ra.',
          crossExamClueId: 'c1_cl4'
        }
      ],
      clues: [
        {
          id: 'c1_cl1',
          title: 'Đoạn sợi cước bện phủ nhựa',
          category: 'Vật chứng',
          icon: '🧵',
          foundAt: 'Cổ áo nạn nhân · Bàn vẽ',
          detail:
            'Một mẩu dây cước bện lụa mảnh phủ nhựa thông dẻo vướng lại trên cổ áo ông Phúc, trùng loại cuộn dây treo trong kho mà Minh Khôi thấy có người rút ra lúc 21:05.',
          keyPoint: 'Hung khí là dây cước bện lụa chịu lực trong kho dụng cụ.'
        },
        {
          id: 'c1_cl2',
          title: 'Khăn lụa chàm vấy dầu tràm',
          category: 'Vật chứng',
          icon: '🧣',
          foundAt: 'Bờ tường sân giếng sau',
          detail:
            'Chiếc khăn quấn tay thấm mồ hôi và mùi nhựa thông đặc trưng của thợ làm khung tre, rơi đúng đường tắt từ cửa hậu Xưởng vẽ lụa ra sân giếng.',
          keyPoint: 'Khớp nhân chứng thấy Quốc Bảo vội rời khỏi xưởng lúc 21:18.'
        },
        {
          id: 'c1_cl3',
          title: 'Ảnh du khách 21:05 & Bảng cầu dao',
          category: 'Số hóa',
          icon: '📸',
          foundAt: 'Bến sông & Hộp điện xưởng',
          detail:
            'Siêu dữ liệu ảnh xác nhận Thanh Hà có mặt tại bến hoa đăng lúc 21:05. Trong khi đó cần gạt cầu dao Xưởng vẽ lụa dính rõ vệt muội sáp đen từ bàn tay phải.',
          keyPoint: 'Thanh Hà ngoại phạm; người tắt điện 21:20 tay phải dính muội sáp.'
        },
        {
          id: 'c1_cl4',
          title: 'Hóa đơn 21:22 & Tin nhắn bán mẫu',
          category: 'Giấy tờ',
          icon: '📱',
          foundAt: 'Quầy cà phê bờ đối diện',
          detail:
            'Hóa đơn có giờ in máy 21:22 chứng minh Võ Đức Tài không ở hiện trường. Kèm ảnh chụp màn hình tin nhắn từ số máy Quốc Bảo chào bán trộm mẫu đèn rồng.',
          keyPoint: 'Tài ngoại phạm; lộ hành vi gian lận của Quốc Bảo.'
        },
        {
          id: 'c1_cl5',
          title: 'Bản di chúc & Giấy sang tên xé dở',
          category: 'Giấy tờ',
          icon: '📜',
          foundAt: 'Ngăn kéo bàn ông Phúc',
          detail:
            'Tờ di chúc còn dấu mực đỏ ghi rõ trao toàn quyền xưởng đèn cho Lê Thanh Hà, đồng thời truất quyền thừa kế của Nguyễn Quốc Bảo do bán lén mẫu vẽ.',
          keyPoint: 'Khớp động cơ trực tiếp: tranh đoạt quyền thừa kế xưởng.'
        }
      ],
      weapons: [
        {
          id: 'c1_w1',
          name: 'Dây cước bện lụa',
          icon: '🧵',
          forensic: 'Để lại vệt mảnh ở cổ & sợi phủ nhựa thông trùng khớp vật chứng.',
          foundAt: 'Kho dây lụa'
        },
        {
          id: 'c1_w2',
          name: 'Cây vót tre nung',
          icon: '🎋',
          forensic: 'Phủ lớp bụi mịn từ tuần trước, không có dấu cầm nắm mới.',
          foundAt: 'Giá treo tường'
        },
        {
          id: 'c1_w3',
          name: 'Bình gốm hoa nâu',
          icon: '🏺',
          forensic: 'Chỉ sứt nhẹ khi rơi xuống nền, không có vết va trên nạn nhân.',
          foundAt: 'Sàn xưởng'
        },
        {
          id: 'c1_w4',
          name: 'Dao rọc giấy lụa',
          icon: '🔪',
          forensic: 'Còn nguyên niêm phong trong hộp da, lưỡi sạch hoàn toàn.',
          foundAt: 'Ngăn kéo khóa'
        }
      ],
      scenes: [
        {
          id: 'c1_sc1',
          name: 'Xưởng vẽ lụa',
          icon: '🏮',
          detail: 'Cửa hậu khép hờ, cầu dao dính muội sáp đen, di chúc xé dở trên bàn vẽ.'
        },
        {
          id: 'c1_sc2',
          name: 'Sân trước đèn kéo quân',
          icon: '🎪',
          detail: 'Đông người qua lại và camera quán đối diện soi rõ suốt đêm.'
        },
        {
          id: 'c1_sc3',
          name: 'Bến thả hoa đăng',
          icon: '🌊',
          detail: 'Nơi du khách chụp ảnh liên tục cùng Thanh Hà lúc 20:50–21:15.'
        },
        {
          id: 'c1_sc4',
          name: 'Gian bếp sau',
          icon: '🍵',
          detail: 'Chỉ có ấm đồng sôi và vết nước trà tràn nhỏ.'
        }
      ],
      motives: [
        {
          id: 'c1_m1',
          name: 'Tranh đoạt quyền thừa kế xưởng',
          icon: '📜',
          detail: 'Bị gạch tên khỏi giấy sang tên tiệm do lén chào bán mẫu đèn gia truyền.'
        },
        {
          id: 'c1_m2',
          name: 'Nợ cờ bạc chồng chất',
          icon: '💰',
          detail: 'Sổ sách hội quán không ghi nhận khoản vay nóng hay đòi nợ nào.'
        },
        {
          id: 'c1_m3',
          name: 'Bị ép giá mua lại bản mẫu',
          icon: '🤝',
          detail: 'Thương lái đã có hóa đơn rời đi sớm và chỉ là người nhận tin chào bán.'
        },
        {
          id: 'c1_m4',
          name: 'Trả thù chuyện tình cảm cũ',
          icon: '💔',
          detail: 'Không có bất kỳ mâu thuẫn riêng tư nào giữa nạn nhân và các nghi phạm.'
        }
      ],
      hints: [
        'Hãy xem Chứng cứ #3 và #4: ảnh du khách 21:05 và hóa đơn cà phê 21:22 đã loại trừ ngay hai nghi phạm.',
        'Mảnh dây cước bện lụa trên cổ áo cùng dấu muội sáp đen ở cầu dao Xưởng vẽ lụa chỉ về một người duy nhất.',
        'Chất vấn Nguyễn Quốc Bảo để lộ lời nói dối về muội sáp đen và nối thẳng với Bản di chúc xé dở!'
      ],
      solution: {
        suspectId: 'c1_s2',
        weaponId: 'c1_w1',
        sceneId: 'c1_sc1',
        motiveId: 'c1_m1',
        explanation:
          'Khi phát hiện bản di chúc gạch tên mình vì lén rao bán mẫu đèn rồng (Chứng cứ #4, #5), Nguyễn Quốc Bảo đã rút cuộn dây cước bện lụa trong kho (Lời khai Khôi, Chứng cứ #1) và ra tay với ông Phúc ngay trong Xưởng vẽ lụa lúc 21:10. Sau đó hắn gạt tắt cầu dao lúc 21:20 để lại vết muội sáp đen trên tay phải, rồi đánh rơi chiếc khăn lụa chàm khi chuồn ra sân giếng (Lời khai Thanh Hà, Chứng cứ #2, #3).'
      }
    },
    {
      id: 'c2',
      title: 'Chuyến Tàu Đêm Bắc Nam',
      subtitle: 'Tàu Thống Nhất SE2 · Đèo Hải Vân',
      difficulty: 2,
      timeLabel: '02:15 · Toa giường nằm 5',
      briefing:
        'Nhà sưu tập đồng hồ cổ Phạm Văn Kiên bị đánh gục trong Buồng ngủ số 4, Toa 5 khi tàu đang xuyên hầm đèo Hải Vân. Chiếc hộp da đựng quả lắc vàng 18K biến mất, cửa buồng chốt chặt từ bên trong nhưng ô cửa gió nối hành lang đã bị tháo ốc gọn ghẽ.',
      timeline: [
        { time: '01:30', event: 'Tàu dừng ga Huế; hành khách buồng 3 và 5 xuống mua nước rồi lên toa.' },
        { time: '01:55', event: 'Ông Kiên báo tiếp viên sẽ khóa cửa nghỉ sớm, hộp đồng hồ đặt trên bàn con.' },
        { time: '02:05', event: 'Tàu chui hầm đèo Hải Vân, đèn hành lang chập chờn tối suốt 4 phút.' },
        { time: '02:15', event: 'Tiếp viên đẩy xe tới thấy khay cà phê đổ trước Buồng 4, cửa chốt từ trong.' },
        { time: '02:25', event: 'Trưởng tàu phá khóa phụ: ông Kiên bất tỉnh vì vết đập sau gáy, hộp vàng trống không.' }
      ],
      suspects: [
        {
          id: 'c2_s1',
          name: 'Đỗ Hoàng Lâm',
          role: 'Thợ cơ khí',
          avatar: '🛠️',
          alibi: 'Khai ngủ say một mạch trong Buồng 3 kế bên từ 01:40 tới khi phá cửa.',
          statement:
            'Tôi đi công tác mệt rã rời nên ngủ liền một mạch từ ga Huế. Khi tàu qua hầm tắt đèn tôi cũng không hay biết gì.',
          crossExam:
            'Chiếc cờ-lê mạ crôm trong túi tôi dính dầu mỡ sao? Tại tôi hay sửa lặt vặt! Còn găng tay len xám vương bụi đồng cạnh cửa gió ư? Sao bác biết nó rơi sát Buồng 4?!',
          crossExamClueId: 'c2_cl2'
        },
        {
          id: 'c2_s2',
          name: 'Hoàng Thu Trang',
          role: 'Tiếp viên toa 5',
          avatar: '👩',
          alibi: 'Pha chế tại quầy trực đầu toa, camera quầy ghi hình liên tục 01:50–02:15.',
          statement:
            'Lúc 02:15 tôi đẩy xe cà phê tới thì thấy cửa Buồng 4 khóa trái trong nhưng không ai đáp lời nên báo trưởng tàu ngay.',
          crossExam:
            'Đúng 02:04 ngay trước lúc chui hầm, tôi thấy ông Lâm Buồng 3 mở hé cửa nhìn đồng hồ và cầm một túi đồ nghề vải xanh nhỏ.',
          crossExamClueId: 'c2_cl3'
        },
        {
          id: 'c2_s3',
          name: 'Bùi Trọng Nghĩa',
          role: 'Kỹ sư trắc địa',
          avatar: '👨‍💼',
          alibi: 'Ngồi đánh cờ tại Toa nhà ăn cùng trưởng ga phụ trực ca đến 02:20.',
          statement:
            'Tôi uống bia và đánh cờ với anh trưởng ga phụ từ 01:30 đến 02:20, cả toa ăn đều nhìn thấy tôi.',
          crossExam:
            'Tối qua ông Kiên khoe chiếc đồng hồ cổ trị giá 800 triệu và nhắc từng kiện một gã thợ cơ khí cũ vì làm hỏng ổ cót vàng của ông.',
          crossExamClueId: 'c2_cl5'
        },
        {
          id: 'c2_s4',
          name: 'Phan Ngọc Ánh',
          role: 'Nhà báo du lịch',
          avatar: '📸',
          alibi: 'Chụp ảnh đêm ở Sảnh nối toa 6; ảnh gốc RAW lưu chuẩn giờ 02:07.',
          statement:
            'Tôi ra sảnh toa 6 chụp vệt đèn hầm Hải Vân suốt từ 02:00. Thẻ nhớ máy ảnh vẫn lưu đủ thời gian gốc.',
          crossExam:
            'Tầm 02:11 tôi thấy bóng một người đàn ông mặc áo lấm dầu chui khom từ ô cửa gió hành lang lùi thẳng vào Buồng 3 rồi kéo rèm kín mít.',
          crossExamClueId: 'c2_cl4'
        },
        {
          id: 'c2_s5',
          name: 'Lý Minh Quân',
          role: 'Doanh nhân đá quý',
          avatar: '🤵',
          alibi: 'Vào Buồng 6 lúc 02:02; nhật ký khóa thẻ điện tử không mở lại tới 02:25.',
          statement:
            'Tôi định thương lượng mua lại đồng hồ nhưng ông ấy chưa chốt giá. Nhật ký khóa thẻ điện tử Buồng 6 minh oan rõ ràng cho tôi.',
          crossExam:
            'Vali tôi toàn đá mẫu, không dính một xu vụn vàng nào. Ngược lại lúc 02:12 tôi nghe rõ tiếng kim loại va lạch cạch sát vách Buồng 3.',
          crossExamClueId: 'c2_cl1'
        }
      ],
      clues: [
        {
          id: 'c2_cl1',
          title: 'Ốc cửa gió & Vệt sơn xanh',
          category: 'Pháp y',
          icon: '🔩',
          foundAt: 'Ô thông gió trên cửa Buồng 4',
          detail:
            'Bốn con ốc lục giác bị vặn bằng cờ-lê cỡ 10. Mép lỗ gió còn xước vệt sơn xanh khớp màu túi vải đồ nghề của thợ cơ khí Buồng 3.',
          keyPoint: 'Hung thủ chui từ cửa gió bằng cờ-lê cỡ 10 để vào Buồng 4 khóa kín.'
        },
        {
          id: 'c2_cl2',
          title: 'Găng tay len xám vấy bụi vàng',
          category: 'Vật chứng',
          icon: '🧤',
          foundAt: 'Kẽ cửa gió · Sát Buồng 3',
          detail:
            'Một chiếc găng tay len xám bị sờn rách, dính dầu máy tàu và bụi kim loại đồng vàng từ hộp đồng hồ — trùng khớp sợi len trên áo khoác Đỗ Hoàng Lâm.',
          keyPoint: 'Vật chứng trói chặt Đỗ Hoàng Lâm với ô cửa gió Buồng 4.'
        },
        {
          id: 'c2_cl3',
          title: 'Camera quầy trực & Nhật ký thẻ từ',
          category: 'Số hóa',
          icon: '📹',
          foundAt: 'Phòng trưởng tàu',
          detail:
            'Dữ liệu tàu xác nhận tiếp viên Trang đứng tại quầy trực đến 02:15, Lý Minh Quân khóa thẻ Buồng 6 lúc 02:02 và Bùi Trọng Nghĩa ở Toa nhà ăn đến 02:20.',
          keyPoint: 'Loại trừ hoàn toàn Trang, Quân và Nghĩa.'
        },
        {
          id: 'c2_cl4',
          title: 'Tệp ảnh RAW 02:07 ở Sảnh toa 6',
          category: 'Số hóa',
          icon: '📷',
          foundAt: 'Máy ảnh Phan Ngọc Ánh',
          detail:
            'Dữ liệu gốc máy ảnh chứng minh Ngọc Ánh đang chụp vệt đèn ở Sảnh nối toa 6 lúc 02:07, đúng khoảng thời gian tàu chui hầm.',
          keyPoint: 'Chứng minh Phan Ngọc Ánh vô tội.'
        },
        {
          id: 'c2_cl5',
          title: 'Hồ sơ tranh chấp xưởng đồng hồ',
          category: 'Giấy tờ',
          icon: '📂',
          foundAt: 'Cặp da của nạn nhân',
          detail:
            'Quyết định tòa án ghi rõ ông Kiên từng thắng kiện, buộc Đỗ Hoàng Lâm bồi thường khoản tiền lớn do làm hỏng bộ máy đồng hồ cổ năm ngoái.',
          keyPoint: 'Động cơ rõ ràng: đoạt báu vật vàng để trả nợ kiện tụng.'
        }
      ],
      weapons: [
        {
          id: 'c2_w1',
          name: 'Cờ-lê mạ crôm cỡ 10',
          icon: '🔧',
          forensic: 'Khớp cả 4 ốc lục giác cửa gió và vết lõm sắc cạnh sau gáy nạn nhân.',
          foundAt: 'Túi đồ nghề Buồng 3'
        },
        {
          id: 'c2_w2',
          name: 'Phích nước inox',
          icon: '🫖',
          forensic: 'Móp nhẹ ở đáy do va khay cà phê, sạch dấu sinh học.',
          foundAt: 'Hành lang toa 5'
        },
        {
          id: 'c2_w3',
          name: 'Chốt cửa sắt toa tàu',
          icon: '🪝',
          forensic: 'Gắn chặt cố định trên bản lề trong, không thể tháo rời.',
          foundAt: 'Cửa chính Buồng 4'
        },
        {
          id: 'c2_w4',
          name: 'Chân máy ảnh carbon',
          icon: '📷',
          forensic: 'Gấp gọn nguyên vẹn trong ba-lô Ngọc Ánh ở toa 6.',
          foundAt: 'Sảnh nối toa 6'
        }
      ],
      scenes: [
        {
          id: 'c2_sc1',
          name: 'Buồng ngủ số 4 (Toa 5)',
          icon: '🛏️',
          detail: 'Cửa chính khóa trong, ô gió bị tháo ốc bằng cờ-lê cỡ 10, hộp vàng trống.'
        },
        {
          id: 'c2_sc2',
          name: 'Toa nhà ăn',
          icon: '🍽️',
          detail: 'Có trưởng ga phụ ngồi đánh cờ cùng Bùi Trọng Nghĩa tới 02:20.'
        },
        {
          id: 'c2_sc3',
          name: 'Sảnh nối toa 6',
          icon: '🚪',
          detail: 'Lưu ảnh RAW chụp hầm Hải Vân lúc 02:07.'
        },
        {
          id: 'c2_sc4',
          name: 'Quầy trực đầu toa',
          icon: '☕',
          detail: 'Camera nội bộ soi trọn không gian, xác nhận tiếp viên trực liên tục.'
        }
      ],
      motives: [
        {
          id: 'c2_m1',
          name: 'Cướp báu vật trả nợ kiện tụng',
          icon: '⌚',
          detail: 'Đoạt quả lắc vàng 18K để bù khoản bồi thường thua kiện ông Kiên.'
        },
        {
          id: 'c2_m2',
          name: 'Ép giảm giá thương vụ đá quý',
          icon: '💼',
          detail: 'Hai bên mới trò chuyện mua bán lịch sự, không có sức ép tài chính.'
        },
        {
          id: 'c2_m3',
          name: 'Săn tin độc quyền giật gân',
          icon: '📰',
          detail: 'Nhà báo chỉ chụp phong cảnh đêm và chưa từng tiếp xúc nạn nhân.'
        },
        {
          id: 'c2_m4',
          name: 'Bất mãn lịch trực ca đêm',
          icon: '⏰',
          detail: 'Tiếp viên mới nhận toa, hoàn toàn không mâu thuẫn với hành khách.'
        }
      ],
      hints: [
        'Bốn bằng chứng số (camera quầy, khóa thẻ điện tử, nhân chứng toa ăn, ảnh RAW 02:07) đã loại trừ 4 nghi phạm!',
        'Cửa Buồng 4 chốt trong — hung thủ chỉ có thể tháo ô cửa gió bằng cờ-lê cỡ 10 khi đèn hầm tắt lúc 02:05.',
        'Chất vấn Đỗ Hoàng Lâm để vạch trần lời khai về găng tay len xám, đối chiếu Hồ sơ tranh chấp trong cặp da!'
      ],
      solution: {
        suspectId: 'c2_s1',
        weaponId: 'c2_w1',
        sceneId: 'c2_sc1',
        motiveId: 'c2_m1',
        explanation:
          'Bốn hành khách còn lại đều có bằng chứng ngoại phạm vững chắc (Chứng cứ #3, #4). Chỉ còn Đỗ Hoàng Lâm — người mang mối hận thua kiện ông Kiên (Chứng cứ #5) — đã lợi dụng lúc tàu qua hầm lúc 02:05, dùng cờ-lê mạ crôm cỡ 10 tháo ốc ô cửa gió (Chứng cứ #1), đột nhập Buồng ngủ số 4 tấn công nạn nhân cướp quả lắc vàng 18K rồi đánh rơi găng tay len xám dính bụi vàng khi chui về Buồng 3 (Chứng cứ #2, Lời khai Ngọc Ánh).'
      }
    },
    {
      id: 'c3',
      title: 'Chén Trà Độc Ở Trà Quán Mùa Thu',
      subtitle: 'Phố cổ Hà Nội · Tiệc thưởng trà kín',
      difficulty: 3,
      timeLabel: '17:45 · Gác trà tầng hai',
      briefing:
        'Trà sư lừng danh Vũ Minh Trí gục xuống tử vong ngay sau ngụm trà shan tuyết cổ thụ tại Gác trà tầng hai. Bốn vị khách cùng một ấm tử sa đều ở nguyên trong khuôn viên kín — nhưng riêng chén men ngọc rạn của cụ vương vị đắng hạnh nhân cực nhẹ.',
      timeline: [
        { time: '17:00', event: 'Cụ Trí khai tiệc thẩm trà; ấm tử sa được tráng nước sôi chung cho cả 5 chén.' },
        { time: '17:18', event: 'Cả nhóm xuống Sân sỏi vườn trúc ngắm chậu lan quý, để khay trà lại trên gác.' },
        { time: '17:26', event: 'Một bóng người mặc áo khoác màu be cúi sát khay trà trên Gác trà tầng hai.' },
        { time: '17:34', event: 'Mọi người quay lên gác, cầm đúng chén đánh dấu hoa văn riêng.' },
        { time: '17:45', event: 'Cụ Trí nhấp ngụm đầu từ chén men ngọc rạn rồi ngã gục ngay bên bàn.' }
      ],
      suspects: [
        {
          id: 'c3_s1',
          name: 'Đoàn Hải Yến',
          role: 'Nghệ nhân pha trà cộng sự',
          avatar: '🍵',
          alibi: 'Đứng ở Sân sỏi vườn trúc suốt 17:18–17:34 chỉnh ánh sáng chụp cây lan cùng khách.',
          statement:
            'Tôi đồng hành cùng cụ Trí 12 năm. Nước ấm tử sa được rót từ cùng một nguồn, cả 4 người kia uống đều bình an vô sự.',
          crossExam:
            'Độc chắc chắn không nằm trong ấm tử sa! Lúc 17:25 tôi thấy chị Ngọc Lan viện cớ tìm lọ dầu gió để đi lên cầu thang gác một mình.',
          crossExamClueId: 'c3_cl2'
        },
        {
          id: 'c3_s2',
          name: 'Nguyễn Ngọc Lan',
          role: 'Nhà phê bình ẩm thực',
          avatar: '👩‍💼',
          alibi: 'Khai chỉ chạy lên hành lang lấy áo khoác đúng 30 giây rồi đi xuống.',
          statement:
            'Chén trà quý thế kia ai dám động vào. Tôi chỉ lên lấy khăn giấy ngoài hành lang chứ không bước vào cạnh bàn trà!',
          crossExam:
            'Bụi phấn trúc đào dính móng tay tôi ư? Chắc gió vườn thổi bám vào! Còn ống nhỏ giọt thủy tinh vỡ đầu đó... tôi dùng pha tinh dầu thôi! Ai lại đi bóc mẽ bài quảng cáo trà giả của tôi chứ... khoan đã!',
          crossExamClueId: 'c3_cl4'
        },
        {
          id: 'c3_s3',
          name: 'Trịnh Văn Hào',
          role: 'Người buôn ấm tử sa',
          avatar: '🧔',
          alibi: 'Ngồi ở Hiên châm than cùng người gác cổng từ 17:15 đến 17:32.',
          statement:
            'Tôi bán cho cụ cái ấm cổ 300 triệu, cụ mới trả một nửa — cụ mất đi tôi đòi tiền ai bây giờ?',
          crossExam:
            'Tôi tình cờ thấy chị Lan vội nhét một tờ giấy nháp có chữ ký cụ Trí vào túi xách ngay trước lúc vào tiệc.',
          crossExamClueId: 'c3_cl5'
        },
        {
          id: 'c3_s4',
          name: 'Mai Khắc Tùng',
          role: 'Bác sĩ đông y bạn già',
          avatar: '👨‍⚕️',
          alibi: 'Bắt mạch cho cháu bé con người gác cổng tại Gian nhà dưới từ 17:20 đến 17:33.',
          statement:
            'Tôi ở dưới gian gác cổng kê đơn thuốc suốt hơn 10 phút. Mùi hạnh nhân đắng chỉ bốc lên từ vành chén của cụ Trí.',
          crossExam:
            'Trước giờ khai tiệc, chị Ngọc Lan hỏi tôi rất kỹ về chiết xuất trúc đào hòa trong nước nóng 80°C. Lúc đó tôi chỉ nghĩ chị ấy tham khảo tư liệu viết báo.',
          crossExamClueId: 'c3_cl3'
        },
        {
          id: 'c3_s5',
          name: 'Lê Gia Bảo',
          role: 'Sinh viên chụp ảnh',
          avatar: '📸',
          alibi: 'Chụp chuỗi ảnh liên tiếp ở Sân sỏi vườn trúc suốt 17:18–17:35.',
          statement:
            'Cháu nhận chụp thuê buổi trà, hoàn toàn không quen ai trong quán. Thẻ nhớ máy ảnh cháu vẫn lưu nguyên từng khung giờ.',
          crossExam:
            'Cháu vừa phóng to ảnh lúc 17:26 — góc trên cùng lọt vào ô cửa Gác trà tầng hai: một người phụ nữ mặc áo khoác màu be đang cúi xuống khay chén men ngọc!',
          crossExamClueId: 'c3_cl1'
        }
      ],
      clues: [
        {
          id: 'c3_cl1',
          title: 'Tấm ảnh 17:26 ở ô cửa Gác trà',
          category: 'Số hóa',
          icon: '📷',
          foundAt: 'Thẻ nhớ máy ảnh Gia Bảo',
          detail:
            'Góc trên bức ảnh chụp lan lúc 17:26 ghi rõ bóng một người mặc áo khoác màu be — trùng hệt trang phục Nguyễn Ngọc Lan — cúi sát khay chén men ngọc trên Gác trà tầng hai.',
          keyPoint: 'Phủ nhận hoàn toàn lời khai “không bước tới gần bàn trà”.'
        },
        {
          id: 'c3_cl2',
          title: 'Xét nghiệm ấm tử sa & chén riêng',
          category: 'Pháp y',
          icon: '🧪',
          foundAt: 'Khay trà chính trên gác',
          detail:
            'Trà trong ấm tử sa hoàn toàn sạch sẽ! Chỉ duy nhất đáy chén men ngọc rạn của cụ Trí dương tính cực mạnh với chiết xuất lá trúc đào cô đặc.',
          keyPoint: 'Độc được nhỏ thẳng vào chén riêng trong lúc cả nhóm xuống sân.'
        },
        {
          id: 'c3_cl3',
          title: 'Ghi chép tra cứu độc dược',
          category: 'Giấy tờ',
          icon: '📖',
          foundAt: 'Sổ tay kẹp bên bàn phụ',
          detail:
            'Mảnh giấy chép tay ghi rõ tỷ lệ hòa tan chiết xuất trúc đào trong nước trà nóng 80°C mà không làm đổi màu nước hay sủi bọt.',
          keyPoint: 'Khớp cuộc hỏi dò bác sĩ Tùng trước giờ tiệc.'
        },
        {
          id: 'c3_cl4',
          title: 'Ống nhỏ giọt thủy tinh vỡ đầu',
          category: 'Vật chứng',
          icon: '💧',
          foundAt: 'Chậu hoa hành lang Gác trà',
          detail:
            'Miệng ống vương giọt chất lỏng đắng mùi hạnh nhân cùng dấu vân tay sắc nét trùng khớp tuyệt đối với Nguyễn Ngọc Lan.',
          keyPoint: 'Chứng cứ vật lý khóa chặt hung thủ và hung khí.'
        },
        {
          id: 'c3_cl5',
          title: 'Bản nháp bài báo vạch trần',
          category: 'Giấy tờ',
          icon: '📰',
          foundAt: 'Hộc bàn thư của cụ Trí',
          detail:
            'Cụ Trí sắp đăng bài vạch trần Ngọc Lan nhận tiền quảng cáo khống để nâng giá trà giả kém chất lượng, đủ sức chấm dứt sự nghiệp cô ta.',
          keyPoint: 'Động cơ rõ nét: bịt miệng trước khi bê bối bị công bố.'
        }
      ],
      weapons: [
        {
          id: 'c3_w1',
          name: 'Chiết xuất trúc đào (ống nhỏ giọt)',
          icon: '💧',
          forensic: 'Dương tính ở đáy chén men ngọc rạn và dấu vân tay trên ống thủy tinh.',
          foundAt: 'Chậu hoa hành lang'
        },
        {
          id: 'c3_w2',
          name: 'Lá trà shan tuyết cổ thụ',
          icon: '🍃',
          forensic: 'Mẫu lá trong ấm tử sa hoàn toàn sạch, 4 người kia uống không sao.',
          foundAt: 'Ấm tử sa'
        },
        {
          id: 'c3_w3',
          name: 'Viên trầm hương nụ',
          icon: '🕯️',
          forensic: 'Kiểm định không chứa hợp chất độc bay hơi khi đốt.',
          foundAt: 'Đỉnh đồng góc gác'
        },
        {
          id: 'c3_w4',
          name: 'Kim châm bạc đông y',
          icon: '🪡',
          forensic: 'Nguyên vẹn trong bao da vô trùng của bác sĩ Tùng.',
          foundAt: 'Túi khám bệnh'
        }
      ],
      scenes: [
        {
          id: 'c3_sc1',
          name: 'Gác trà tầng hai',
          icon: '🍵',
          detail: 'Đặt khay trà riêng của cụ Trí; lọt bóng áo be lúc 17:26 trong ảnh.'
        },
        {
          id: 'c3_sc2',
          name: 'Sân sỏi vườn trúc',
          icon: '🎋',
          detail: 'Hải Yến và Gia Bảo đứng chụp chậu lan quý suốt 17:18–17:34.'
        },
        {
          id: 'c3_sc3',
          name: 'Gian nhà dưới gác cổng',
          icon: '🏠',
          detail: 'Bác sĩ Tùng bắt mạch cho cháu bé trước mặt người gác cổng.'
        },
        {
          id: 'c3_sc4',
          name: 'Hiên châm than',
          icon: '🔥',
          detail: 'Ông Hào ngồi trông bếp than cùng nhân chứng tới 17:32.'
        }
      ],
      motives: [
        {
          id: 'c3_m1',
          name: 'Bịt miệng bài bóc trần trà giả',
          icon: '📰',
          detail: 'Cụ Trí chuẩn bị công bố chứng cứ phá hủy danh tiếng nhà phê bình.'
        },
        {
          id: 'c3_m2',
          name: 'Chiếm đoạt chiếc ấm tử sa cổ',
          icon: '🏺',
          detail: 'Cụ mất đi khiến ông Hào thiệt nửa số tiền bán ấm chưa nhận.'
        },
        {
          id: 'c3_m3',
          name: 'Giành quyền làm chủ trà quán',
          icon: '🔑',
          detail: 'Hải Yến đang đồng sở hữu quán và đứng ở sân suốt lúc hạ độc.'
        },
        {
          id: 'c3_m4',
          name: 'Mâu thuẫn thù lao chụp ảnh',
          icon: '💸',
          detail: 'Sinh viên mới chụp lần đầu, đã thanh toán đủ tiền trước buổi tiệc.'
        }
      ],
      hints: [
        'Ấm tử sa chung hoàn toàn vô hại! Hung thủ chỉ nhỏ độc vào chén men ngọc rạn khi cả nhóm xuống vườn lúc 17:18.',
        'Mở Chứng cứ #1 (Tấm ảnh 17:26) để xác định người mặc áo khoác màu be cúi sát bàn trà trên Gác trà tầng hai.',
        'Chất vấn Nguyễn Ngọc Lan và đối chiếu Ống nhỏ giọt thủy tinh cùng Bản nháp bài báo trong hộc bàn cụ Trí!'
      ],
      solution: {
        suspectId: 'c3_s2',
        weaponId: 'c3_w1',
        sceneId: 'c3_sc1',
        motiveId: 'c3_m1',
        explanation:
          'Lo sợ bài báo vạch trần hành vi quảng cáo khống trà giả hủy hoại sự nghiệp (Chứng cứ #5), Nguyễn Ngọc Lan đã lén hỏi dò bác sĩ Tùng về độ hòa tan của chiết xuất trúc đào (Chứng cứ #3). Nhân lúc mọi người xuống vườn lúc 17:18, cô ta quay lên Gác trà tầng hai nhỏ độc thẳng vào chén men ngọc rạn — bị máy ảnh Gia Bảo vô tình chụp lại lúc 17:26 (Chứng cứ #1) — rồi phi tang ống nhỏ giọt dính vân tay vào chậu hoa hành lang (Chứng cứ #2, #4).'
      }
    },
    {
      id: 'c4',
      title: 'Bức Tranh Mất Tích Biệt Thự Sương Mù',
      subtitle: 'Đà Lạt · Biệt thự thông cổ',
      difficulty: 3,
      timeLabel: '23:10 · Phòng tranh kính',
      briefing:
        'Giữa đêm sương dày đặc ở Đà Lạt, bức sơn mài cổ “Bình Minh Hồ Xuân Hương” bị tráo bằng bản giả ngay trong Phòng tranh kính khóa mã số. Bác bảo vệ ngất ngủ trước cửa, chuông hồng ngoại im bặt — thủ phạm hiểu rõ mật mã lẫn cách đánh lừa cảm biến.',
      timeline: [
        { time: '21:45', event: 'Chủ biệt thự Lâm Oanh giới thiệu tranh thật lần cuối trước khi khóa báo động.' },
        { time: '22:15', event: 'Khách khứa rút về phòng riêng nghỉ; bác bảo vệ gác ghế hành lang.' },
        { time: '22:32', event: 'Bảng khóa ghi nhận mở cửa Phòng tranh kính bằng mã hợp lệ rồi đóng sau 6 phút.' },
        { time: '22:45', event: 'Mùi dung môi ete thoang thoảng qua khe thông hơi; bảo vệ ngủ mê trên ghế.' },
        { time: '23:10', event: 'Quản gia đi kiểm tra phát hiện lớp véc-ni trên bức tranh còn ướt nhẹ!' }
      ],
      suspects: [
        {
          id: 'c4_s1',
          name: 'Phan Gia Huy',
          role: 'Chuyên gia phục chế tranh',
          avatar: '🎨',
          alibi: 'Khai nằm xem phim trong phòng lầu 1 từ 22:00 tới 23:10, TV vẫn đang chiếu.',
          statement:
            'Tôi chỉ đến thẩm định độ ẩm bảo quản tranh. Lúc 22:32 tôi nằm xem phim trên lầu, lấy đâu ra mật mã phòng tranh kính!',
          crossExam:
            'Màu son mài ướt trên tay áo tôi là... từ tuýp cũ? Không... tấm lọc đen che mắt hồng ngoại chỉ tạm ngắt còi 6 phút thôi — ủa sao ai biết đúng 6 phút đó là do tôi?!',
          crossExamClueId: 'c4_cl2'
        },
        {
          id: 'c4_s2',
          name: 'Bà Trần Lâm Oanh',
          role: 'Chủ biệt thự',
          avatar: '👩‍🦳',
          alibi: 'Đồng hồ sức khỏe ghi nhịp tim đều và không rời giường ngủ chính từ 22:20 đến 23:00.',
          statement:
            'Đó là báu vật của gia đình, tôi đời nào tự tay tráo giả. Chiều nay tôi có thấy anh Huy đứng lảng vảng sau bàn ghi chép mã an ninh.',
          crossExam:
            'Tôi giao cả bảng màu sơn gốc cho Huy tin tưởng kiểm tra. Không ngờ anh ta đang gánh khoản nợ 1,2 tỷ đồng với đường dây bảo hiểm!',
          crossExamClueId: 'c4_cl5'
        },
        {
          id: 'c4_s3',
          name: 'Đinh Quốc Dũng',
          role: 'Quản gia lâu năm',
          avatar: '🧑‍💼',
          alibi: 'Kiểm kê Nhà kho cuối vườn; camera cổng ghi rõ suốt từ 22:10 đến 23:05.',
          statement:
            '23:10 tôi đi tuần thấy bác bảo vệ ngủ say bất thường, bước vào phòng kính đã sực mùi nhựa sơn mài mới.',
          crossExam:
            'Trong thùng rác sau góc bàn Phòng tranh kính, tôi tìm thấy khăn gạc còn lạnh ngắt mùi bình xịt dung môi ete.',
          crossExamClueId: 'c4_cl1'
        },
        {
          id: 'c4_s4',
          name: 'Vũ Phương Thảo',
          role: 'Cháu gái họa sĩ',
          avatar: '👩‍🎨',
          alibi: 'Gọi video call liên tục với bạn trai từ 22:05 đến 23:02, lưu log đầy đủ.',
          statement:
            'Bà nội đã hứa để lại bức tranh cho cháu, việc gì phải tráo! Lịch sử cuộc gọi video xác nhận cháu không ngắt máy một giây.',
          crossExam:
            'Lúc 22:30 đi ngang ban công, cháu thấy đèn phòng anh Huy vẫn sáng và TV tự chạy nhưng chẳng có bóng người nằm trên giường!',
          crossExamClueId: 'c4_cl4'
        },
        {
          id: 'c4_s5',
          name: 'Hồ Minh Tân',
          role: 'Nhà môi giới đấu giá',
          avatar: '🕴️',
          alibi: 'Ở trong Phòng xông hơi tầng trệt 22:25–22:45; thẻ khóa mở ra lúc 22:47.',
          statement:
            'Tôi chờ thương lượng đưa tranh sang Singapore, kiếm hoa hồng chính đáng. Nhật ký thẻ khóa phòng xông hơi minh bạch 100%.',
          crossExam:
            'Lúc sáng tôi tình cờ thấy một lọ véc-ni tươi cùng màu bản giả nằm gọn trong vali da nâu của chuyên gia Phan Gia Huy.',
          crossExamClueId: 'c4_cl3'
        }
      ],
      clues: [
        {
          id: 'c4_cl1',
          title: 'Bình xịt ete & Khăn gạc mới',
          category: 'Pháp y',
          icon: '🧪',
          foundAt: 'Thùng rác Phòng tranh kính',
          detail:
            'Loại dung môi pha ete tinh khiết chuyên dùng trong phòng phục chế cổ vật — không bán lẻ — đủ sức khiến bác bảo vệ ngủ mê trong 30 phút.',
          keyPoint: 'Chất gây mê đến thẳng từ đồ nghề phục chế tranh.'
        },
        {
          id: 'c4_cl2',
          title: 'Nhật ký mã khóa 22:32 & Son mài ướt',
          category: 'Số hóa',
          icon: '🔐',
          foundAt: 'Bảng điều khiển cửa kính',
          detail:
            'Cửa mở đúng lúc 22:32 bằng mã chủ nhân và khép sau 6 phút. Mép công tắc còn in vệt son mài ướt trùng hệt bức tranh giả treo thay thế.',
          keyPoint: 'Kẻ tráo tranh mang vết son mài ướt từ bức giả.'
        },
        {
          id: 'c4_cl3',
          title: 'Lọ véc-ni tươi & Tấm lọc hồng ngoại',
          category: 'Vật chứng',
          icon: '🖼️',
          foundAt: 'Vali da nâu phòng lầu 1',
          detail:
            'Trong hành lý của Phan Gia Huy giấu một lọ véc-ni sơn mài còn hở nắp cùng tấm kính đen lọc tia hồng ngoại vừa khít mắt cảm biến.',
          keyPoint: 'Công cụ vô hiệu hóa cảm biến nằm ngay trong vali Huy.'
        },
        {
          id: 'c4_cl4',
          title: 'Nhật ký số & Nhịp tim đồng hồ',
          category: 'Số hóa',
          icon: '📱',
          foundAt: 'Thiết bị cá nhân 4 nghi phạm',
          detail:
            'Video call xác nhận Phương Thảo (22:05–23:02), đồng hồ sinh học minh oan bà Lâm Oanh, thẻ khóa phòng xông hơi minh oan ông Tân, camera cổng minh oan Dũng.',
          keyPoint: 'Loại trừ triệt để 4 nghi phạm còn lại.'
        },
        {
          id: 'c4_cl5',
          title: 'Thư đòi nợ 1,2 tỷ đồng',
          category: 'Giấy tờ',
          icon: '💳',
          foundAt: 'Bản nháp trên máy tính bảng',
          detail:
            'Email mật cho thấy Phan Gia Huy nợ nhóm bảo hiểm nước ngoài 1,2 tỷ đồng và cam kết giao bức “Bình Minh Hồ Xuân Hương” thật ngay sáng hôm sau.',
          keyPoint: 'Động cơ không thể chối cãi: gán tranh thật trừ nợ.'
        }
      ],
      weapons: [
        {
          id: 'c4_w1',
          name: 'Bình xịt ete & Tấm lọc hồng ngoại',
          icon: '🧪',
          forensic: 'Dung môi phòng phục chế vô hiệu hóa bảo vệ và che mắt cảm biến 6 phút.',
          foundAt: 'Thùng rác & Vali lầu 1'
        },
        {
          id: 'c4_w2',
          name: 'Khăn tắm thấm nước lạnh',
          icon: '🧴',
          forensic: 'Đồ dùng cá nhân bình thường tại phòng xông hơi tầng trệt.',
          foundAt: 'Tầng trệt'
        },
        {
          id: 'c4_w3',
          name: 'Cưa tay cắt kính',
          icon: '🪚',
          forensic: 'Mặt kính phòng tranh còn nguyên lành, không có vết cắt nào.',
          foundAt: 'Nhà kho vườn'
        },
        {
          id: 'c4_w4',
          name: 'Thanh sắt kẹp khung',
          icon: '🔩',
          forensic: 'Phủ bụi dày nguyên chỗ cũ trong góc dụng cụ.',
          foundAt: 'Kệ dụng cụ'
        }
      ],
      scenes: [
        {
          id: 'c4_sc1',
          name: 'Phòng tranh kính',
          icon: '🖼️',
          detail: 'Mã khóa mở lúc 22:32, véc-ni chưa khô và còn vương bình xịt ete.'
        },
        {
          id: 'c4_sc2',
          name: 'Phòng xông hơi tầng trệt',
          icon: '♨️',
          detail: 'Thẻ khóa xác nhận ông Minh Tân ở bên trong suốt 22:25–22:47.'
        },
        {
          id: 'c4_sc3',
          name: 'Nhà kho cuối vườn',
          icon: '🏚️',
          detail: 'Camera cổng quan sát rõ quản gia Dũng làm việc suốt buổi.'
        },
        {
          id: 'c4_sc4',
          name: 'Ban công tầng 1',
          icon: '🌫️',
          detail: 'Nơi Phương Thảo đi ngang và phát hiện phòng Huy bỏ trống.'
        }
      ],
      motives: [
        {
          id: 'c4_m1',
          name: 'Gán tranh thật trả nợ 1,2 tỷ đồng',
          icon: '💳',
          detail: 'Phải giao bản gốc cho chủ nợ ngay sáng mai để xóa khoản nợ lớn.'
        },
        {
          id: 'c4_m2',
          name: 'Lừa tiền bảo hiểm cháy nổ',
          icon: '🔥',
          detail: 'Không hề có dấu hiệu cháy hay hồ sơ yêu cầu bồi thường.'
        },
        {
          id: 'c4_m3',
          name: 'Đòi tài sản thừa kế sớm',
          icon: '👑',
          detail: 'Cháu gái đã được hứa hẹn thừa kế và có log cuộc gọi video.'
        },
        {
          id: 'c4_m4',
          name: 'Phá hợp đồng đấu giá Singapore',
          icon: '📉',
          detail: 'Ông Tân chỉ nhận hoa hồng khi bản gốc an toàn sang sàn đấu giá.'
        }
      ],
      hints: [
        'Kính không hề vỡ! Thủ phạm biết mật mã cửa và che mắt hồng ngoại trong đúng 6 phút.',
        'Kiểm tra Chứng cứ #4: cả 4 nghi phạm kia đều có bằng chứng số hoặc camera không thể làm giả.',
        'Khám phá Vali da nâu (Chứng cứ #3) và chất vấn Phan Gia Huy để nghe hắn tự lỡ miệng về 6 phút ngắt còi!'
      ],
      solution: {
        suspectId: 'c4_s1',
        weaponId: 'c4_w1',
        sceneId: 'c4_sc1',
        motiveId: 'c4_m1',
        explanation:
          'Bị chủ nợ bảo hiểm nước ngoài ép giao bản gốc trả 1,2 tỷ đồng (Chứng cứ #5), Phan Gia Huy lén ghi nhớ mã cửa rồi bật TV giả vờ ngủ trong phòng (Lời khai Phương Thảo). Lúc 22:32, hắn dùng bình xịt ete ru ngủ bảo vệ và gắn tấm lọc hồng ngoại ngắt còi 6 phút tại Phòng tranh kính để tráo bức sơn mài giả còn ướt son mài (Chứng cứ #1, #2, #3).'
      }
    },
    {
      id: 'c5',
      title: 'Tiếng Cồng Cuối Cùng Trên Du Thuyền Hạ Long',
      subtitle: 'Vịnh Hạ Long · Đêm giông bão',
      difficulty: 4,
      timeLabel: '00:40 · Boong thượng mũi tàu',
      briefing:
        'Giữa cơn giông quét qua vịnh Hạ Long, một tiếng cồng đồng lẻ loi vang lên lúc 00:35. Khi thủy thủ chạy lên Boong thượng mũi tàu, tỷ phú Trần Khải Minh đã gục bên cột buồm phụ; trong tay phải còn nắm chặt một mảnh khuy măng-sét gãy, còn trang chữ ký hợp đồng rút vốn 200 tỷ bị xé mất.',
      timeline: [
        { time: '23:50', event: 'Mưa giông ập tới; khách được thông báo rút về khoang nghỉ tầng 2.' },
        { time: '00:12', event: 'Ông Minh gọi điện hẹn một đối tác lên boong thượng chốt chuyện giải thể.' },
        { time: '00:28', event: 'Đèn pin ánh vàng quét ngang mũi tàu; mặt boong trơn ướt nước mưa.' },
        { time: '00:35', event: 'Một tiếng cồng đồng vang dội át sấm; bóng áo mưa lao xuống cầu thang mạn phải.' },
        { time: '00:40', event: 'Thủy thủ phát hiện nạn nhân gục bất tỉnh, tay nắm mảnh khuy ngọc bích gãy.' }
      ],
      suspects: [
        {
          id: 'c5_s1',
          name: 'Đặng Tuấn Kiệt',
          role: 'Phó GĐ tài chính',
          avatar: '💼',
          alibi: 'Làm việc tại Phòng điều hành WiFi tầng 1; gửi email ngân hàng lúc 00:33.',
          statement:
            'Tôi thức trắng đêm hoàn tất báo cáo tài chính, máy chủ ghi rõ email tôi gửi lúc 00:33. Tôi không hề đặt chân lên boong.',
          crossExam:
            'Tôi nhận ra ngay mảnh khuy măng-sét ngọc bích khắc chữ “H.S” đó! Nó là quà kỷ niệm của ông chủ bến thuyền Nguyễn Hoàng Sơn — người vừa bị ông Minh dọa rút vốn.',
          crossExamClueId: 'c5_cl2'
        },
        {
          id: 'c5_s2',
          name: 'Nguyễn Hoàng Sơn',
          role: 'Chủ chuỗi tàu du lịch cũ',
          avatar: '⚓',
          alibi: 'Khai uống rượu vang say rồi ngủ li bì tại Khoang 204 từ 23:45 đến 00:45.',
          statement:
            'Giông gió thế này tôi đóng chặt cửa Khoang 204 ngủ từ nửa đêm. Tiếng cồng lúc 00:35 tôi còn tưởng nằm mơ!',
          crossExam:
            'Giày tôi ướt nước biển? Mưa tạt khe cửa thôi! Cái dùi đánh cồng bị móp ư... khoan, tay áo vest phải tôi rụng khuy ngọc bích hồi nào? Ai nói ông Minh sắp rút 200 tỷ ép tôi phá sản?!',
          crossExamClueId: 'c5_cl1'
        },
        {
          id: 'c5_s3',
          name: 'Bùi Thanh Vân',
          role: 'Thư ký riêng',
          avatar: '👩‍💼',
          alibi: 'Dọn sổ sách ở Quầy bar tầng 2 cùng nhân viên pha chế suốt 00:05–00:42.',
          statement:
            'Tôi đối chiếu hồ sơ với cậu pha chế suốt từ nửa đêm. Trước khi lên boong, sếp có in bản hợp đồng rút vốn 200 tỷ đồng.',
          crossExam:
            'Sếp gọi hẹn gặp ông Hoàng Sơn lúc 00:12! Sếp bảo nếu sáng mai không đàm phán xong, cả đội tàu của Sơn sẽ bị ngân hàng siết nợ toàn bộ.',
          crossExamClueId: 'c5_cl5'
        },
        {
          id: 'c5_s4',
          name: 'Trần Gia Khánh',
          role: 'Con trai riêng ông Minh',
          avatar: '🧑',
          alibi: 'Đấu game online ở Khoang 208; máy chủ ghi trận đấu liên tục 00:00–00:36.',
          statement:
            'Tôi chẳng màng chuyện thương trường của bố. Cả tiếng đồng hồ tôi đeo tai nghe đấu giải, đúng 00:36 thì rớt mạng do sét.',
          crossExam:
            'Tầm 00:25 tôi mở khe cửa ban công lấy gió thì thấy ông Hoàng Sơn trùm áo mưa đen cầm đèn pin vàng bước nhanh lên cầu thang mạn phải.',
          crossExamClueId: 'c5_cl3'
        },
        {
          id: 'c5_s5',
          name: 'Lê Quốc Trung',
          role: 'Bác sĩ riêng theo đoàn',
          avatar: '👨‍⚕️',
          alibi: 'Chăm sóc khách say sóng tại Phòng y tế tầng 1 suốt 00:15–00:45.',
          statement:
            'Có cả gia đình hành khách say sóng làm chứng tôi ở phòng y tế suốt nửa tiếng. Khi chạy lên lúc 00:41, ông Minh đã chấn thương nặng sau gáy.',
          crossExam:
            'Vết rách hình vành tròn sắc cạnh trên gáy nạn nhân hoàn toàn không phải chai rượu hay mỏ neo — chỉ khớp với dùi đánh cồng đầu đồng!',
          crossExamClueId: 'c5_cl4'
        }
      ],
      clues: [
        {
          id: 'c5_cl1',
          title: 'Khuy măng-sét ngọc bích khắc “H.S”',
          category: 'Vật chứng',
          icon: '💎',
          foundAt: 'Trong nắm tay phải nạn nhân',
          detail:
            'Mảnh ngọc bích tạo hình mỏ neo khắc rõ chữ viết tắt “H.S” — khớp chính xác chiếc khuy còn thiếu trên tay áo vest phải của Nguyễn Hoàng Sơn.',
          keyPoint: 'Nạn nhân đã giật đứt khuy áo hung thủ khi chống cự.'
        },
        {
          id: 'c5_cl2',
          title: 'Log WiFi 00:33 & Máy chủ game 00:36',
          category: 'Số hóa',
          icon: '💻',
          foundAt: 'Phòng điều hành kỹ thuật',
          detail:
            'Hệ thống mạng ghi nhận email của Tuấn Kiệt gửi lúc 00:33, trận đấu trực tuyến liên tục của Gia Khánh tới 00:36; pha chế làm chứng cho Thanh Vân và khách làm chứng cho bác sĩ Trung.',
          keyPoint: 'Loại trừ cả 4 nghi phạm còn lại khỏi hiện trường.'
        },
        {
          id: 'c5_cl3',
          title: 'Dấu giày cỡ 42 & Nước biển mạn phải',
          category: 'Pháp y',
          icon: '👢',
          foundAt: 'Cầu thang mạn phải · Cửa Khoang 204',
          detail:
            'Vệt giày đế cao su cỡ 42 ướt nước biển nối thẳng từ Boong thượng mũi tàu về cửa Khoang 204 — đôi giày để trong phòng Hoàng Sơn vẫn sũng nước.',
          keyPoint: 'Đường tẩu thoát chỉ thẳng vào khoang của Hoàng Sơn.'
        },
        {
          id: 'c5_cl4',
          title: 'Dùi đánh cồng đầu đồng móp mép',
          category: 'Pháp y',
          icon: '🥁',
          foundAt: 'Giá treo cạnh cồng · Mũi tàu',
          detail:
            'Trên đầu đồng còn bám vết máu loãng nước mưa và sợi tóc nạn nhân, khớp chẩn đoán vết thương vành tròn của bác sĩ Trung.',
          keyPoint: 'Xác nhận hung khí là dùi đánh cồng đầu đồng.'
        },
        {
          id: 'c5_cl5',
          title: 'Hợp đồng rút vốn 200 tỷ xé dở',
          category: 'Giấy tờ',
          icon: '📑',
          foundAt: 'Túi áo mưa nạn nhân',
          detail:
            'Trang còn lại ghi rõ Trần Khải Minh hủy hợp tác, rút 200 tỷ khiến đội tàu Hoàng Sơn phá sản ngay lập tức; trang chữ ký đã bị xé mất.',
          keyPoint: 'Lý do duy nhất dẫn đến cuộc hẹn chết chóc lúc 00:12.'
        }
      ],
      weapons: [
        {
          id: 'c5_w1',
          name: 'Dùi đánh cồng đầu đồng',
          icon: '🥁',
          forensic: 'Bám máu loãng, sợi tóc và khớp chính xác vết hằn vành tròn sau gáy.',
          foundAt: 'Giá treo cồng mũi tàu'
        },
        {
          id: 'c5_w2',
          name: 'Chai rượu vang đáy dày',
          icon: '🍾',
          forensic: 'Còn nguyên nút bần trong Khoang 204, không vết va đập.',
          foundAt: 'Bàn Khoang 204'
        },
        {
          id: 'c5_w3',
          name: 'Mỏ neo dự phòng mini',
          icon: '⚓',
          forensic: 'Nặng 15kg, xích sắt hoen rỉ khóa chết không thể tháo nhanh.',
          foundAt: 'Sàn mũi tàu'
        },
        {
          id: 'c5_w4',
          name: 'Ống nghe y tế inox',
          icon: '🩺',
          forensic: 'Quá nhẹ để gây chấn thương sọ não, sạch hoàn toàn.',
          foundAt: 'Phòng y tế'
        }
      ],
      scenes: [
        {
          id: 'c5_sc1',
          name: 'Boong thượng mũi tàu',
          icon: '🛳️',
          detail: 'Treo cồng đồng, nơi phát hiện khuy ngọc bích & dấu giày cỡ 42 rút về Khoang 204.'
        },
        {
          id: 'c5_sc2',
          name: 'Quầy bar tầng 2',
          icon: '🍸',
          detail: 'Pha chế xác nhận thư ký Thanh Vân ngồi kiểm sổ liên tục.'
        },
        {
          id: 'c5_sc3',
          name: 'Phòng y tế tầng 1',
          icon: '⚕️',
          detail: 'Bác sĩ Trung chăm khách say sóng có người nhà chứng kiến.'
        },
        {
          id: 'c5_sc4',
          name: 'Phòng điều hành WiFi',
          icon: '📡',
          detail: 'Lưu log gửi email ngân hàng lúc 00:33 và kết nối game.'
        }
      ],
      motives: [
        {
          id: 'c5_m1',
          name: 'Ngăn lệnh rút vốn 200 tỷ phá sản',
          icon: '📉',
          detail: 'Nếu thỏa thuận không bị hủy, chuỗi du thuyền sẽ bị ngân hàng siết nợ.'
        },
        {
          id: 'c5_m2',
          name: 'Chiếm quyền thừa kế gia tộc',
          icon: '🏛️',
          detail: 'Con trai riêng có log game liên tục và không màng việc công ty.'
        },
        {
          id: 'c5_m3',
          name: 'Che giấu sai phạm sổ sách',
          icon: '📊',
          detail: 'Phó GĐ tài chính vừa gửi báo cáo minh bạch lên ngân hàng lúc 00:33.'
        },
        {
          id: 'c5_m4',
          name: 'Bán bí mật hải trình tàu',
          icon: '🗺️',
          detail: 'Không có bất kỳ chứng cứ rò rỉ lịch trình nào.'
        }
      ],
      hints: [
        'Mở Chứng cứ #2: log email 00:33, log game 00:36 cùng hai nhân chứng ở quầy bar và phòng y tế đã gạch tên 4 nghi phạm.',
        'Dấu giày cỡ 42 dẫn thẳng về Khoang 204; hung khí có vết máu bám nằm ngay cạnh giá treo cồng trên Boong thượng mũi tàu.',
        'Chất vấn Nguyễn Hoàng Sơn để đối chiếu chiếc khuy măng-sét “H.S” và hợp đồng rút vốn 200 tỷ!'
      ],
      solution: {
        suspectId: 'c5_s2',
        weaponId: 'c5_w1',
        sceneId: 'c5_sc1',
        motiveId: 'c5_m1',
        explanation:
          'Bị dồn vào đường cùng trước quyết định rút vốn 200 tỷ (Chứng cứ #5), Nguyễn Hoàng Sơn nhận cuộc hẹn 00:12 lên Boong thượng mũi tàu. Trong lúc giằng co xé trang chữ ký, ông Minh giật đứt chiếc khuy măng-sét ngọc bích “H.S” (Chứng cứ #1). Hoàng Sơn vớ dùi đánh cồng đầu đồng tấn công nạn nhân (Chứng cứ #4) gây tiếng cồng lạc lúc 00:35 rồi tháo chạy theo cầu thang mạn phải về Khoang 204, để lại vệt giày sũng nước biển (Chứng cứ #3).'
      }
    }
  ];

  function getCaseById(caseId) {
    return CASES.find((c) => c.id === caseId) || null;
  }

  function resolveCase(caseId, rng) {
    if (caseId === 'random') {
      const rand = typeof rng === 'function' ? rng : Math.random;
      const idx = Math.floor(rand() * CASES.length) % CASES.length;
      return CASES[idx < 0 ? 0 : idx];
    }
    return getCaseById(caseId) || CASES[0];
  }

  function normalizeDeductions(obj) {
    const src = obj && typeof obj === 'object' ? obj : {};
    return {
      suspectId: String(src.suspectId || ''),
      weaponId: String(src.weaponId || ''),
      sceneId: String(src.sceneId || ''),
      motiveId: String(src.motiveId || '')
    };
  }

  function cloneMarks(marks) {
    const out = {};
    if (!marks || typeof marks !== 'object') return out;
    for (const k of Object.keys(marks)) {
      const v = marks[k];
      if (v === 'suspect' || v === 'cleared') out[k] = v;
    }
    return out;
  }

  function createInitialState({ caseId = 'c1', difficulty = 'standard', rng = Math.random } = {}) {
    const chosen = resolveCase(caseId, rng);
    const diff = difficulty === 'expert' ? 'expert' : 'standard';
    const maxAttempts = diff === 'expert' ? 1 : 3;
    return {
      caseId: chosen.id,
      difficulty: diff,
      maxAttempts,
      attemptsLeft: maxAttempts,
      cluesFound: [],
      interrogated: [],
      hintsShown: 0,
      marks: {},
      deductions: {
        suspectId: '',
        weaponId: '',
        sceneId: '',
        motiveId: ''
      },
      guessHistory: [],
      status: 'playing',
      rank: null
    };
  }

  function cloneState(state) {
    if (!state || typeof state !== 'object') {
      return createInitialState();
    }
    const maxAttempts = state.difficulty === 'expert' ? 1 : Number(state.maxAttempts) || 3;
    return {
      caseId: (getCaseById(state.caseId) || CASES[0]).id,
      difficulty: state.difficulty === 'expert' ? 'expert' : 'standard',
      maxAttempts,
      attemptsLeft: Math.max(0, Math.min(maxAttempts, Number.isFinite(Number(state.attemptsLeft)) ? Number(state.attemptsLeft) : maxAttempts)),
      cluesFound: Array.isArray(state.cluesFound) ? Array.from(new Set(state.cluesFound.map(String))) : [],
      interrogated: Array.isArray(state.interrogated) ? Array.from(new Set(state.interrogated.map(String))) : [],
      hintsShown: Math.max(0, Math.min(3, Math.floor(Number(state.hintsShown) || 0))),
      marks: cloneMarks(state.marks),
      deductions: normalizeDeductions(state.deductions),
      guessHistory: Array.isArray(state.guessHistory)
        ? state.guessHistory.map((g) => ({
            attempt: Number(g.attempt) || 1,
            suspectId: String(g.suspectId || ''),
            weaponId: String(g.weaponId || ''),
            sceneId: String(g.sceneId || ''),
            motiveId: String(g.motiveId || ''),
            correctCount: Number(g.correctCount) || 0,
            matches: {
              suspect: Boolean(g.matches && g.matches.suspect),
              weapon: Boolean(g.matches && g.matches.weapon),
              scene: Boolean(g.matches && g.matches.scene),
              motive: Boolean(g.matches && g.matches.motive)
            }
          }))
        : [],
      status: state.status === 'won' || state.status === 'lost' ? state.status : 'playing',
      rank: state.rank === 'S' || state.rank === 'A' || state.rank === 'B' ? state.rank : null
    };
  }

  function inspectClue(state, clueId) {
    const next = cloneState(state);
    const caseData = getCaseById(next.caseId) || CASES[0];
    if (!caseData.clues.some((c) => c.id === clueId)) return next;
    if (!next.cluesFound.includes(clueId)) {
      next.cluesFound.push(clueId);
    }
    return next;
  }

  function interrogateSuspect(state, suspectId) {
    const next = cloneState(state);
    const caseData = getCaseById(next.caseId) || CASES[0];
    if (!caseData.suspects.some((s) => s.id === suspectId)) return next;
    if (!next.interrogated.includes(suspectId)) {
      next.interrogated.push(suspectId);
    }
    return next;
  }

  function revealHint(state) {
    const next = cloneState(state);
    const caseData = getCaseById(next.caseId) || CASES[0];
    const maxHints = caseData.hints.length;
    if (next.hintsShown >= maxHints) {
      return {
        nextState: next,
        state: next,
        hint: caseData.hints[maxHints - 1] || '',
        hintsShown: next.hintsShown,
        maxHints,
        exhausted: true
      };
    }
    const idx = next.hintsShown;
    next.hintsShown += 1;
    return {
      nextState: next,
      state: next,
      hint: caseData.hints[idx] || '',
      hintsShown: next.hintsShown,
      maxHints,
      exhausted: next.hintsShown >= maxHints
    };
  }

  function setNoteMark(state, itemKey, mark) {
    const next = cloneState(state);
    const key = String(itemKey || '').trim();
    if (!key) return next;
    const current = next.marks[key] || '';
    let resolved;
    if (mark === undefined) {
      const idx = NOTE_MARKS.indexOf(current);
      resolved = NOTE_MARKS[(idx + 1) % NOTE_MARKS.length];
    } else if (NOTE_MARKS.includes(mark)) {
      resolved = mark;
    } else {
      resolved = '';
    }
    if (resolved) {
      next.marks[key] = resolved;
    } else {
      delete next.marks[key];
    }
    return next;
  }

  function setDeduction(state, field, value) {
    const next = cloneState(state);
    if (!DEDUCTION_FIELDS.includes(field)) return next;
    next.deductions[field] = String(value || '');
    return next;
  }

  function computeRank(attemptUsed, hintsShown) {
    if (attemptUsed <= 1 && hintsShown === 0) return 'S';
    if (attemptUsed <= 2) return 'A';
    return 'B';
  }

  function submitDeduction(state, choiceObj) {
    const next = cloneState(state);
    const caseData = getCaseById(next.caseId) || CASES[0];
    if (next.status !== 'playing') {
      return {
        nextState: next,
        state: next,
        valid: false,
        error: 'Vụ án đã kết thúc.',
        correctCount: 0,
        matches: { suspect: false, weapon: false, scene: false, motive: false },
        solved: next.status === 'won',
        lost: next.status === 'lost',
        rank: next.rank
      };
    }

    const merged = choiceObj && typeof choiceObj === 'object'
      ? {
          suspectId: choiceObj.suspectId !== undefined ? String(choiceObj.suspectId || '') : next.deductions.suspectId,
          weaponId: choiceObj.weaponId !== undefined ? String(choiceObj.weaponId || '') : next.deductions.weaponId,
          sceneId: choiceObj.sceneId !== undefined ? String(choiceObj.sceneId || '') : next.deductions.sceneId,
          motiveId: choiceObj.motiveId !== undefined ? String(choiceObj.motiveId || '') : next.deductions.motiveId
        }
      : { ...next.deductions };

    const validSuspect = caseData.suspects.some((s) => s.id === merged.suspectId);
    const validWeapon = caseData.weapons.some((w) => w.id === merged.weaponId);
    const validScene = caseData.scenes.some((sc) => sc.id === merged.sceneId);
    const validMotive = caseData.motives.some((m) => m.id === merged.motiveId);

    if (!validSuspect || !validWeapon || !validScene || !validMotive) {
      return {
        nextState: next,
        state: next,
        valid: false,
        error: 'Vui lòng chọn đủ 4 mảnh ghép: Hung thủ, Hung khí, Bối cảnh và Động cơ.',
        correctCount: 0,
        matches: { suspect: false, weapon: false, scene: false, motive: false },
        solved: false,
        lost: false,
        rank: null
      };
    }

    next.deductions = merged;
    const sol = caseData.solution;
    const matches = {
      suspect: merged.suspectId === sol.suspectId,
      weapon: merged.weaponId === sol.weaponId,
      scene: merged.sceneId === sol.sceneId,
      motive: merged.motiveId === sol.motiveId
    };
    const correctCount =
      (matches.suspect ? 1 : 0) +
      (matches.weapon ? 1 : 0) +
      (matches.scene ? 1 : 0) +
      (matches.motive ? 1 : 0);

    const attemptUsed = next.guessHistory.length + 1;
    next.guessHistory.push({
      attempt: attemptUsed,
      suspectId: merged.suspectId,
      weaponId: merged.weaponId,
      sceneId: merged.sceneId,
      motiveId: merged.motiveId,
      correctCount,
      matches
    });

    if (correctCount === 4) {
      next.status = 'won';
      next.rank = computeRank(attemptUsed, next.hintsShown);
      return {
        nextState: next,
        state: next,
        valid: true,
        correctCount: 4,
        matches,
        solved: true,
        lost: false,
        rank: next.rank
      };
    }

    next.attemptsLeft = Math.max(0, next.attemptsLeft - 1);
    if (next.attemptsLeft <= 0) {
      next.status = 'lost';
      next.rank = null;
    }

    return {
      nextState: next,
      state: next,
      valid: true,
      correctCount,
      matches,
      solved: false,
      lost: next.status === 'lost',
      rank: null
    };
  }

  function getStatus(state) {
    const safe = cloneState(state);
    const caseData = getCaseById(safe.caseId) || CASES[0];
    return {
      caseId: safe.caseId,
      difficulty: safe.difficulty,
      status: safe.status,
      attemptsLeft: safe.attemptsLeft,
      maxAttempts: safe.maxAttempts,
      cluesCount: safe.cluesFound.length,
      totalClues: caseData.clues.length,
      interrogatedCount: safe.interrogated.length,
      totalSuspects: caseData.suspects.length,
      hintsShown: safe.hintsShown,
      maxHints: caseData.hints.length,
      rank: safe.rank
    };
  }

  function getPublicView(state) {
    const safe = cloneState(state);
    const caseData = getCaseById(safe.caseId) || CASES[0];
    const isEnded = safe.status !== 'playing';

    const view = {
      caseId: caseData.id,
      title: caseData.title,
      subtitle: caseData.subtitle,
      difficulty: caseData.difficulty,
      modeDifficulty: safe.difficulty,
      timeLabel: caseData.timeLabel,
      briefing: caseData.briefing,
      timeline: caseData.timeline.map((t) => ({ time: t.time, event: t.event })),
      maxAttempts: safe.maxAttempts,
      attemptsLeft: safe.attemptsLeft,
      cluesFound: safe.cluesFound.slice(),
      interrogated: safe.interrogated.slice(),
      hintsShown: safe.hintsShown,
      maxHints: caseData.hints.length,
      hints: caseData.hints.slice(0, safe.hintsShown),
      marks: cloneMarks(safe.marks),
      deductions: { ...safe.deductions },
      guessHistory: safe.guessHistory.map((g) => ({
        attempt: g.attempt,
        suspectId: g.suspectId,
        weaponId: g.weaponId,
        sceneId: g.sceneId,
        motiveId: g.motiveId,
        correctCount: g.correctCount,
        matches: { ...g.matches }
      })),
      status: safe.status,
      rank: safe.rank,
      suspects: caseData.suspects.map((s) => {
        const unlocked = isEnded || safe.interrogated.includes(s.id);
        return {
          id: s.id,
          name: s.name,
          role: s.role,
          avatar: s.avatar,
          alibi: s.alibi,
          statement: s.statement,
          interrogated: safe.interrogated.includes(s.id),
          crossExam: unlocked ? s.crossExam : null,
          crossExamClueId: unlocked ? (s.crossExamClueId || null) : null
        };
      }),
      clues: caseData.clues.map((c) => {
        const inspected = isEnded || safe.cluesFound.includes(c.id);
        return {
          id: c.id,
          title: c.title,
          category: c.category,
          icon: c.icon,
          foundAt: c.foundAt,
          inspected: safe.cluesFound.includes(c.id),
          detail: inspected ? c.detail : null,
          keyPoint: inspected ? c.keyPoint : null
        };
      }),
      weapons: caseData.weapons.map((w) => ({ ...w })),
      scenes: caseData.scenes.map((sc) => ({ ...sc })),
      motives: caseData.motives.map((m) => ({ ...m }))
    };

    if (isEnded) {
      view.solution = { ...caseData.solution };
    }

    return view;
  }

  return {
    CASES,
    getCaseById,
    createInitialState,
    cloneState,
    inspectClue,
    interrogateSuspect,
    revealHint,
    setNoteMark,
    setDeduction,
    submitDeduction,
    getStatus,
    getPublicView
  };
})();

export const detectiveGame = (() => {
  const SOLVED_KEY = 'hcv_detective_solved_v1';
  const memSolved = {};

  const EMBLEM_SVG = `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="4" y="4" width="56" height="56" rx="16" fill="#5D3A24"/>
    <path d="M12 18h14l4 4h20a3 3 0 0 1 3 3v24a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4V21a3 3 0 0 1 1-3Z" fill="#DFC9A1" stroke="#3E2516" stroke-width="2"/>
    <rect x="16" y="26" width="24" height="22" rx="2.5" fill="#FAF2E1" stroke="#A68C63" stroke-width="1.5"/>
    <path d="M20 32h13M20 37h10M20 42h8" stroke="#6E5233" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="43" cy="43" r="8" fill="#B5422E" stroke="#F4D9B0" stroke-width="1.6"/>
    <circle cx="43" cy="43" r="5" fill="#94301F" stroke="#E5B76E" stroke-width="1" stroke-dasharray="2 1.8"/>
    <circle cx="29" cy="28" r="9.5" fill="#1F4A4A" fill-opacity="0.22" stroke="#D7A84E" stroke-width="3"/>
    <circle cx="26" cy="25" r="2.2" fill="#FCF9F3" opacity="0.65"/>
    <path d="m36 35 7 7" stroke="#6B4226" stroke-width="4" stroke-linecap="round"/>
    <path d="m36 35 7 7" stroke="#D7A84E" stroke-width="1.8" stroke-linecap="round"/>
  </svg>`;

  const SEAL_ICON = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8" fill="currentColor" fill-opacity="0.16"/>
    <circle cx="12" cy="12" r="6" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2.4 2"/>
    <path d="M9.5 12.2 11.2 14l3.5-3.8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

  const TAB_DEFS = [
    { id: 'scene', label: 'Hiện trường', icon: '🗂️' },
    { id: 'clues', label: 'Chứng cứ', icon: '🔍' },
    { id: 'suspects', label: 'Nghi phạm', icon: '🕵️' },
    { id: 'refs', label: 'Hung khí', icon: '🧪' },
    { id: 'conclude', label: 'Kết luận', icon: '🩸' }
  ];

  const rulesHtml = `
    <div class="rules-section">
      <h4>Mục tiêu phá án</h4>
      <p>Bạn vào vai điều tra viên lật mở <b>5 hồ sơ vụ án</b> kỳ bí khắp Việt Nam. Hãy phân tích bằng chứng, phát hiện mâu thuẫn để tìm ra đủ <b>4 mảnh ghép</b>:</p>
      <ul>
        <li><b>Hung thủ</b> · <b>Hung khí</b> · <b>Bối cảnh</b> · <b>Động cơ</b></li>
      </ul>
    </div>
    <div class="rules-section">
      <h4>Quy trình điều tra</h4>
      <ul>
        <li><b>Hiện trường:</b> Đọc tóm tắt vụ án và rà soát mốc thời gian (timeline).</li>
        <li><b>Chứng cứ:</b> Chạm từng hồ sơ mật để soi chi tiết pháp y & điểm mấu chốt.</li>
        <li><b>Nghi phạm:</b> Bấm <b>Chất vấn</b> để buộc nghi phạm khai lời đối chất ẩn; gắn dấu <b>Nghi vấn</b> hoặc <b>Loại</b> để sổ tay luôn gọn gàng.</li>
        <li><b>Hung khí:</b> Đối chiếu thông số pháp y của 4 hung khí, 4 bối cảnh và 4 động cơ.</li>
        <li><b>Gợi ý (?/💡):</b> Dùng nút <b>Gợi ý</b> ở thanh công cụ dưới cùng để mở tối đa 3 manh mối định hướng.</li>
      </ul>
    </div>
    <div class="rules-section">
      <h4>Xếp hạng phá án</h4>
      <ul>
        <li><b>Hạng S:</b> Phá án đúng ngay lần đầu, không dùng gợi ý.</li>
        <li><b>Hạng A:</b> Đúng lần đầu có gợi ý, hoặc đúng ở lần 2.</li>
        <li><b>Hạng B:</b> Đúng ở lần 3 (chế độ Tiêu chuẩn).</li>
        <li><b>Chế độ Chuyên gia:</b> Chỉ 1 cơ hội kết luận duy nhất!</li>
        <li><b>Phòng nhiều máy:</b> Cả đội cùng soi chứng cứ, chất vấn và gắn dấu sổ tay theo thời gian thực.</li>
      </ul>
    </div>
  `;

  const setupOptions = [
    {
      key: 'caseId',
      label: 'Chọn hồ sơ vụ án',
      type: 'segmented',
      defaultValue: 'c1',
      options: [
        { value: 'random', label: 'Ngẫu nhiên' },
        { value: 'c1', label: 'Vụ 1' },
        { value: 'c2', label: 'Vụ 2' },
        { value: 'c3', label: 'Vụ 3' },
        { value: 'c4', label: 'Vụ 4' },
        { value: 'c5', label: 'Vụ 5' }
      ]
    },
    {
      key: 'difficulty',
      label: 'Chế độ phá án',
      type: 'segmented',
      defaultValue: 'standard',
      options: [
        { value: 'standard', label: 'Tiêu chuẩn · 3 lần' },
        { value: 'expert', label: 'Chuyên gia · 1 lần' }
      ]
    }
  ];

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function starsText(n) {
    const filled = Math.max(1, Math.min(4, Number(n) || 1));
    const total = Math.max(3, filled);
    return '★'.repeat(filled) + '☆'.repeat(total - filled);
  }

  function loadSolvedMap() {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(SOLVED_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') return { ...parsed };
        }
      }
    } catch {
      // Fallback to in-memory map in restricted environments
    }
    return { ...memSolved };
  }

  function recordSolvedRank(caseId, rank) {
    const order = { S: 3, A: 2, B: 1 };
    const current = loadSolvedMap();
    const prev = current[caseId];
    if (!prev || (order[rank] || 0) >= (order[prev] || 0)) {
      current[caseId] = rank;
    }
    memSolved[caseId] = current[caseId];
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(SOLVED_KEY, JSON.stringify(current));
      }
    } catch {
      // ignore storage errors
    }
    return current;
  }

  function rankLabel(rank) {
    if (rank === 'S') return 'Thám Tử Huyền Thoại';
    if (rank === 'A') return 'Điều Tra Viên Xuất Sắc';
    if (rank === 'B') return 'Phá Án Thành Công';
    return 'Hồ Sơ Khép Lại';
  }

  function mount(container, config, api, savedState) {
    const room = api && api.room && api.room.isRoom ? api.room : null;
    const isRoom = Boolean(room);
    const isHost = !isRoom || Boolean(room.isHost);
    const myName = (api && api.currentUser && api.currentUser.displayName) || 'Điều tra viên';
    const myAvatar = (api && api.currentUser && api.currentUser.avatar) || '🕵️';
    const activeDifficulty = config && config.difficulty === 'expert' ? 'expert' : 'standard';

    let destroyed = false;
    let gameOverFired = false;
    let activeTab = 'scene';
    let lastNotice = '';
    let solvedMap = loadSolvedMap();
    let roomUnsubList = [];

    // Authoritative state for solo or room host
    let state = null;
    // Public view rendered for both solo, host, and room guests
    let currentView = null;

    if (!isRoom || isHost) {
      if (savedState && savedState.caseId && DetectiveEngine.getCaseById(savedState.caseId)) {
        state = DetectiveEngine.cloneState(savedState);
      } else {
        state = DetectiveEngine.createInitialState({
          caseId: (config && config.caseId) || 'c1',
          difficulty: activeDifficulty
        });
      }
      currentView = DetectiveEngine.getPublicView(state);
    } else {
      // Guest initial placeholder view until host broadcasts
      const fallbackState = DetectiveEngine.createInitialState({
        caseId: (config && config.caseId) || 'c1',
        difficulty: activeDifficulty
      });
      currentView = DetectiveEngine.getPublicView(fallbackState);
    }

    const root = document.createElement('div');
    root.className = 'det-shell';
    container.innerHTML = '';
    container.appendChild(root);

    function safeSound(name) {
      if (api && typeof api.playSound === 'function') api.playSound(name);
    }

    function safeVibrate(pattern) {
      if (api && typeof api.vibrate === 'function') api.vibrate(pattern);
    }

    function safeToast(msg) {
      if (api && typeof api.showToast === 'function' && msg) api.showToast(msg);
    }

    function persistSoloState() {
      if (isRoom || !state || !api || typeof api.saveState !== 'function') return;
      if (state.status !== 'playing') {
        api.saveState(null);
      } else {
        api.saveState(DetectiveEngine.cloneState(state));
      }
    }

    function broadcastRoomState(eventNote = '') {
      if (!isRoom || !isHost || !state) return;
      const pub = DetectiveEngine.getPublicView(state);
      currentView = pub;
      room.broadcastView(() => ({
        view: pub,
        eventNote,
        solvedMap: { ...solvedMap }
      }));
    }

    function emitHud() {
      if (!api || typeof api.updateHud !== 'function' || !currentView) return;
      const caseIdx = Math.max(1, DetectiveEngine.CASES.findIndex((c) => c.id === currentView.caseId) + 1);
      const cluesN = currentView.cluesFound.length;
      const totalC = currentView.clues.length;
      const interN = currentView.interrogated.length;
      const totalS = currentView.suspects.length;

      let statusText = `Vụ ${caseIdx}/5 · Soi ${cluesN}/${totalC} chứng cứ · Hỏi ${interN}/${totalS}`;
      if (currentView.status === 'won') {
        statusText = `Phá án thành công · Hạng ${currentView.rank}`;
      } else if (currentView.status === 'lost') {
        statusText = 'Chưa phá được án · Xem giải thích hồ sơ';
      } else if (currentView.attemptsLeft === 1 && currentView.maxAttempts > 1) {
        statusText = `Cảnh báo: Chỉ còn 1 lần kết luận cuối!`;
      }

      const teammateCount = isRoom && Array.isArray(room.players) ? room.players.length : 1;

      api.updateHud({
        topPlayer: {
          name: `Vụ ${caseIdx}: ${currentView.title}`,
          avatar: '📁',
          score: `${currentView.cluesFound.length}/${totalC} cc`,
          active: false
        },
        bottomPlayer: {
          name: isRoom ? `${myName} (+${Math.max(0, teammateCount - 1)})` : myName,
          avatar: myAvatar,
          score: `Còn ${currentView.attemptsLeft}/${currentView.maxAttempts} lần`,
          active: currentView.status === 'playing'
        },
        statusText,
        canUndo: false,
        canHint: currentView.status === 'playing' && currentView.hintsShown < currentView.maxHints,
        canFlip: false
      });
    }

    function triggerGameOverIfNeeded(prevStatus, view) {
      if (gameOverFired || !view || prevStatus !== 'playing' || view.status === 'playing') return;
      gameOverFired = true;
      if (view.status === 'won') {
        solvedMap = recordSolvedRank(view.caseId, view.rank || 'B');
        safeSound('win');
        safeVibrate([25, 45, 25, 45, 35]);
        if (api && typeof api.onGameOver === 'function') {
          const sol = view.solution || {};
          const culprit = view.suspects.find((s) => s.id === sol.suspectId);
          api.onGameOver({
            result: 'win',
            title: `Phá Án · Hạng ${view.rank}!`,
            subtitle: `${view.title} — ${rankLabel(view.rank)}`,
            summary: culprit
              ? `Hung thủ: ${culprit.name}. ${sol.explanation || ''}`
              : sol.explanation || ''
          });
        }
      } else {
        safeSound('invalid');
        safeVibrate([40, 60, 40]);
        if (api && typeof api.onGameOver === 'function') {
          const sol = view.solution || {};
          const culprit = view.suspects.find((s) => s.id === sol.suspectId);
          api.onGameOver({
            result: 'loss',
            title: 'Hết Lượt Kết Luận',
            subtitle: view.title,
            summary: culprit
              ? `Sự thật là ${culprit.name}. ${sol.explanation || ''}`
              : sol.explanation || ''
          });
        }
      }
    }

    function getMarkFor(key) {
      return (currentView && currentView.marks && currentView.marks[key]) || '';
    }

    function renderStampBtns(itemKey, compact = false) {
      const mk = getMarkFor(itemKey);
      return `
        <div class="det-stamp-row ${compact ? 'is-compact' : ''}">
          <button type="button" class="det-stamp-btn is-suspect ${mk === 'suspect' ? 'is-active' : ''}"
            data-action="mark" data-key="${esc(itemKey)}" data-mark="${mk === 'suspect' ? '' : 'suspect'}"
            aria-pressed="${mk === 'suspect'}">
            ${mk === 'suspect' ? '● ' : ''}Nghi vấn
          </button>
          <button type="button" class="det-stamp-btn is-cleared ${mk === 'cleared' ? 'is-active' : ''}"
            data-action="mark" data-key="${esc(itemKey)}" data-mark="${mk === 'cleared' ? '' : 'cleared'}"
            aria-pressed="${mk === 'cleared'}">
            ${mk === 'cleared' ? '✕ ' : ''}Loại
          </button>
        </div>
      `;
    }

    function renderSceneTab(view) {
      const cluesDone = view.cluesFound.length;
      const askDone = view.interrogated.length;
      const totalC = view.clues.length;
      const totalS = view.suspects.length;
      const progressPct = Math.round(((cluesDone + askDone) / Math.max(1, totalC + totalS)) * 100);

      const casePills = DetectiveEngine.CASES.map((c, idx) => {
        const isCurrent = c.id === view.caseId;
        const solvedRank = solvedMap[c.id];
        return `
          <button type="button" class="det-case-pill ${isCurrent ? 'is-active' : ''} ${solvedRank ? 'is-solved' : ''}"
            data-action="switch-case" data-case-id="${esc(c.id)}" ${isRoom && !isHost ? 'disabled' : ''}>
            <span>Vụ ${idx + 1}</span>
            ${solvedRank ? `<em class="det-pill-rank">${esc(solvedRank)}</em>` : ''}
          </button>
        `;
      }).join('');

      const timelineHtml = view.timeline
        .map(
          (t) => `
          <div class="det-timeline-item">
            <div class="det-tl-time">${esc(t.time)}</div>
            <div class="det-tl-dot" aria-hidden="true"></div>
            <div class="det-tl-event">${esc(t.event)}</div>
          </div>
        `
        )
        .join('');

      const hintsHtml =
        view.hints.length > 0
          ? `
          <section class="det-card det-hint-box">
            <div class="det-section-title">Manh mối định hướng (${view.hintsShown}/${view.maxHints})</div>
            <ul class="det-hint-list">
              ${view.hints.map((h, i) => `<li><b>Gợi ý ${i + 1}:</b> ${esc(h)}</li>`).join('')}
            </ul>
          </section>
        `
          : '';

      return `
        <section class="det-card det-dossier-cover">
          <div class="det-cover-top">
            <span class="det-classified-stamp">MẬT</span>
            <span class="det-time-chip">${esc(view.timeLabel)}</span>
          </div>
          <h3 class="det-case-title">${esc(view.title)}</h3>
          <p class="det-case-sub">${esc(view.subtitle)} · Độ khó <span class="det-stars">${esc(starsText(view.difficulty))}</span></p>
          <p class="det-briefing">${esc(view.briefing)}</p>
          <div class="det-progress-wrap">
            <div class="det-progress-meta">
              <span>Tiến độ điều tra: <b>${progressPct}%</b></span>
              <span>${cluesDone}/${totalC} chứng cứ · ${askDone}/${totalS} chất vấn</span>
            </div>
            <div class="det-progress-track"><div class="det-progress-fill" style="width:${progressPct}%"></div></div>
          </div>
          <div class="det-quick-ctas">
            <button type="button" class="det-cta-soft" data-action="tab" data-tab="clues">Soi chứng cứ →</button>
            <button type="button" class="det-cta-soft" data-action="tab" data-tab="suspects">Chất vấn →</button>
          </div>
        </section>

        ${hintsHtml}

        <section class="det-card">
          <div class="det-section-title">Trục thời gian vụ án</div>
          <div class="det-timeline">${timelineHtml}</div>
        </section>

        <section class="det-card det-case-switcher">
          <div class="det-section-title">Chọn nhanh hồ sơ ${isRoom && !isHost ? '(chủ phòng)' : ''}</div>
          <div class="det-case-pills">${casePills}</div>
        </section>
      `;
    }

    function renderCluesTab(view) {
      const cards = view.clues
        .map((clue, idx) => {
          const markKey = `clue:${clue.id}`;
          const mk = getMarkFor(markKey);
          const code = `#0${idx + 1}`;
          if (!clue.inspected) {
            return `
              <button type="button" class="det-clue-card is-sealed" data-action="inspect-clue" data-clue-id="${esc(clue.id)}">
                <div class="det-clue-head">
                  <span class="det-clue-code">${code} · ${esc(clue.category)}</span>
                  <span class="det-mini-stamp">CHƯA SOI</span>
                </div>
                <div class="det-clue-sealed-body">
                  <span class="det-clue-icon">${esc(clue.icon)}</span>
                  <div class="det-clue-sealed-text">
                    <div class="det-clue-title">${esc(clue.title)}</div>
                    <div class="det-clue-meta">Vị trí: ${esc(clue.foundAt)}</div>
                  </div>
                </div>
                <div class="det-clue-open-hint">Chạm để mở niêm phong & soi pháp y</div>
              </button>
            `;
          }
          return `
            <article class="det-clue-card is-open ${mk === 'suspect' ? 'is-marked-suspect' : mk === 'cleared' ? 'is-marked-cleared' : ''}">
              <div class="det-clue-head">
                <span class="det-clue-code">${code} · ${esc(clue.category)}</span>
                <span class="det-mini-stamp is-done">ĐÃ SOI</span>
              </div>
              <div class="det-clue-top-row">
                <span class="det-clue-icon">${esc(clue.icon)}</span>
                <div>
                  <div class="det-clue-title">${esc(clue.title)}</div>
                  <div class="det-clue-meta">Thu giữ tại: ${esc(clue.foundAt)}</div>
                </div>
              </div>
              <p class="det-clue-detail">${esc(clue.detail)}</p>
              <div class="det-clue-keypoint"><b>Điểm mấu chốt:</b> ${esc(clue.keyPoint)}</div>
              ${renderStampBtns(markKey, true)}
            </article>
          `;
        })
        .join('');

      return `
        <div class="det-tab-intro">
          <span>Đã mở niêm phong <b>${view.cluesFound.length}/${view.clues.length}</b> hồ sơ vật chứng</span>
          ${view.cluesFound.length < view.clues.length ? '<span class="det-intro-tag">Chạm từng thẻ để soi</span>' : '<span class="det-intro-tag is-jade">Đã đủ vật chứng</span>'}
        </div>
        <div class="det-stack">${cards}</div>
      `;
    }

    function renderSuspectsTab(view) {
      const cards = view.suspects
        .map((s) => {
          const markKey = `suspect:${s.id}`;
          const mk = getMarkFor(markKey);
          const linkedClue = s.crossExamClueId ? view.clues.find((c) => c.id === s.crossExamClueId) : null;
          return `
            <article class="det-suspect-card ${mk === 'suspect' ? 'is-marked-suspect' : mk === 'cleared' ? 'is-marked-cleared' : ''}">
              <div class="det-suspect-top">
                <div class="det-avatar-box">${esc(s.avatar)}</div>
                <div class="det-suspect-ident">
                  <div class="det-suspect-name-row">
                    <h4 class="det-suspect-name">${esc(s.name)}</h4>
                    ${
                      mk === 'suspect'
                        ? '<span class="det-badge-stamp is-suspect">NGHI VẤN</span>'
                        : mk === 'cleared'
                          ? '<span class="det-badge-stamp is-cleared">ĐÃ LOẠI</span>'
                          : ''
                    }
                  </div>
                  <div class="det-suspect-role">${esc(s.role)}</div>
                </div>
              </div>

              <div class="det-alibi-box">
                <span class="det-alibi-label">Ngoại phạm khai báo:</span>
                <span>${esc(s.alibi)}</span>
              </div>

              <p class="det-statement">“${esc(s.statement)}”</p>

              ${
                s.interrogated && s.crossExam
                  ? `
                  <div class="det-crossexam-box">
                    <div class="det-crossexam-label">⚖️ Lời khai đối chất</div>
                    <p>${esc(s.crossExam)}</p>
                    ${
                      linkedClue
                        ? `<button type="button" class="det-link-clue-btn" data-action="jump-clue" data-clue-id="${esc(linkedClue.id)}">
                            ${esc(linkedClue.icon)} Đối chiếu: ${esc(linkedClue.title)} →
                          </button>`
                        : ''
                    }
                  </div>
                `
                  : `
                  <button type="button" class="det-interrogate-btn" data-action="interrogate" data-suspect-id="${esc(s.id)}">
                    Chất vấn sâu để tìm mâu thuẫn
                  </button>
                `
              }

              ${renderStampBtns(markKey, false)}
            </article>
          `;
        })
        .join('');

      return `
        <div class="det-tab-intro">
          <span>Đã chất vấn <b>${view.interrogated.length}/${view.suspects.length}</b> nghi phạm</span>
          <span class="det-intro-tag">Đánh dấu Nghi vấn / Loại</span>
        </div>
        <div class="det-stack">${cards}</div>
      `;
    }

    function renderRefsTab(view) {
      const weaponsHtml = view.weapons
        .map((w) => {
          const mkKey = `weapon:${w.id}`;
          const mk = getMarkFor(mkKey);
          return `
            <article class="det-ref-card ${mk === 'suspect' ? 'is-marked-suspect' : mk === 'cleared' ? 'is-marked-cleared' : ''}">
              <div class="det-ref-top">
                <span class="det-ref-icon">${esc(w.icon)}</span>
                <div>
                  <div class="det-ref-title">${esc(w.name)}</div>
                  <div class="det-ref-meta">Tìm thấy: ${esc(w.foundAt)}</div>
                </div>
              </div>
              <p class="det-ref-detail">${esc(w.forensic)}</p>
              ${renderStampBtns(mkKey, true)}
            </article>
          `;
        })
        .join('');

      const scenesHtml = view.scenes
        .map((sc) => {
          const mkKey = `scene:${sc.id}`;
          const mk = getMarkFor(mkKey);
          return `
            <article class="det-ref-card ${mk === 'suspect' ? 'is-marked-suspect' : mk === 'cleared' ? 'is-marked-cleared' : ''}">
              <div class="det-ref-top">
                <span class="det-ref-icon">${esc(sc.icon)}</span>
                <div class="det-ref-title">${esc(sc.name)}</div>
              </div>
              <p class="det-ref-detail">${esc(sc.detail)}</p>
              ${renderStampBtns(mkKey, true)}
            </article>
          `;
        })
        .join('');

      const motivesHtml = view.motives
        .map((m) => {
          const mkKey = `motive:${m.id}`;
          const mk = getMarkFor(mkKey);
          return `
            <article class="det-ref-card ${mk === 'suspect' ? 'is-marked-suspect' : mk === 'cleared' ? 'is-marked-cleared' : ''}">
              <div class="det-ref-top">
                <span class="det-ref-icon">${esc(m.icon)}</span>
                <div class="det-ref-title">${esc(m.name)}</div>
              </div>
              <p class="det-ref-detail">${esc(m.detail)}</p>
              ${renderStampBtns(mkKey, true)}
            </article>
          `;
        })
        .join('');

      return `
        <div class="det-group-heading">4 Hung khí khả nghi</div>
        <div class="det-stack">${weaponsHtml}</div>
        <div class="det-group-heading">4 Bối cảnh gây án</div>
        <div class="det-stack">${scenesHtml}</div>
        <div class="det-group-heading">4 Động cơ</div>
        <div class="det-stack">${motivesHtml}</div>
      `;
    }

    function renderSelectField({ field, label, icon, items, selectedId }) {
      const opts = [
        `<option value="">— Chọn ${esc(label.toLowerCase())} —</option>`,
        ...items.map((it) => {
          const mk = getMarkFor(`${field.replace('Id', '')}:${it.id}`);
          const suffix = mk === 'suspect' ? ' [★ Nghi vấn]' : mk === 'cleared' ? ' [Đã loại]' : '';
          return `<option value="${esc(it.id)}" ${selectedId === it.id ? 'selected' : ''}>${esc(it.name)}${suffix}</option>`;
        })
      ].join('');

      return `
        <label class="det-picker-card">
          <div class="det-picker-head">
            <span class="det-picker-icon">${icon}</span>
            <span class="det-picker-label">${esc(label)}</span>
          </div>
          <select class="det-select" data-deduct-field="${esc(field)}">
            ${opts}
          </select>
        </label>
      `;
    }

    function renderConcludeTab(view) {
      const d = view.deductions;
      const allSelected = Boolean(d.suspectId && d.weaponId && d.sceneId && d.motiveId);
      const pips = Array.from({ length: view.maxAttempts }, (_, i) => {
        const used = i >= view.attemptsLeft;
        return `<span class="det-attempt-pip ${used ? 'is-used' : ''}" title="${used ? 'Đã dùng' : 'Còn lại'}"></span>`;
      }).join('');

      const historyHtml =
        view.guessHistory.length > 0
          ? `
          <section class="det-card det-history-card">
            <div class="det-section-title">Các lần kết luận trước</div>
            <div class="det-history-list">
              ${view.guessHistory
                .map((g) => {
                  const s = view.suspects.find((x) => x.id === g.suspectId);
                  const w = view.weapons.find((x) => x.id === g.weaponId);
                  const sc = view.scenes.find((x) => x.id === g.sceneId);
                  const m = view.motives.find((x) => x.id === g.motiveId);
                  return `
                    <div class="det-history-row">
                      <div class="det-history-head">
                        <span>Lần ${g.attempt}</span>
                        <span class="det-match-chip ${g.correctCount === 4 ? 'is-win' : g.correctCount >= 2 ? 'is-mid' : 'is-low'}">
                          Đúng ${g.correctCount}/4 mảnh ghép
                        </span>
                      </div>
                      <div class="det-history-detail">
                        <span>👤 ${esc(s ? s.name : '—')}</span>
                        <span>· 🔪 ${esc(w ? w.name : '—')}</span>
                        <span>· 📍 ${esc(sc ? sc.name : '—')}</span>
                        <span>· 🎯 ${esc(m ? m.name : '—')}</span>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </section>
        `
          : '';

      const hintStrip =
        view.hintsShown < view.maxHints
          ? `<button type="button" class="det-hint-inline-btn" data-action="hint">💡 Mở gợi ý (${view.hintsShown}/${view.maxHints})</button>`
          : `<div class="det-hint-exhausted">Đã mở đủ ${view.maxHints}/${view.maxHints} gợi ý</div>`;

      return `
        <section class="det-card det-conclude-head">
          <div class="det-attempts-row">
            <span class="det-attempts-label">Cơ hội kết luận</span>
            <div class="det-attempts-pips">${pips} <b>${view.attemptsLeft}/${view.maxAttempts}</b></div>
          </div>
          ${hintStrip}
        </section>

        <div class="det-pickers-grid">
          ${renderSelectField({ field: 'suspectId', label: 'Hung thủ', icon: '🕵️', items: view.suspects, selectedId: d.suspectId })}
          ${renderSelectField({ field: 'weaponId', label: 'Hung khí', icon: '🔪', items: view.weapons, selectedId: d.weaponId })}
          ${renderSelectField({ field: 'sceneId', label: 'Bối cảnh', icon: '📍', items: view.scenes, selectedId: d.sceneId })}
          ${renderSelectField({ field: 'motiveId', label: 'Động cơ', icon: '🎯', items: view.motives, selectedId: d.motiveId })}
        </div>

        <button type="button" class="det-seal-submit-btn ${allSelected ? 'is-ready' : ''}" data-action="submit-deduction">
          <span class="det-seal-btn-icon">${SEAL_ICON}</span>
          <span>Phá án ngay!</span>
        </button>

        ${historyHtml}
      `;
    }

    function renderReconstruction(view) {
      const won = view.status === 'won';
      const sol = view.solution || {};
      const culprit = view.suspects.find((s) => s.id === sol.suspectId);
      const weapon = view.weapons.find((w) => w.id === sol.weaponId);
      const scene = view.scenes.find((sc) => sc.id === sol.sceneId);
      const motive = view.motives.find((m) => m.id === sol.motiveId);
      const curIdx = DetectiveEngine.CASES.findIndex((c) => c.id === view.caseId);
      const nextCase =
        DetectiveEngine.CASES.find((c, i) => i > curIdx && !solvedMap[c.id]) ||
        DetectiveEngine.CASES.find((c) => !solvedMap[c.id]) ||
        DetectiveEngine.CASES[(curIdx + 1) % DetectiveEngine.CASES.length];

      return `
        <div class="det-recon-scroll">
          <section class="det-recon-hero ${won ? 'is-won' : 'is-lost'}">
            <div class="det-rank-medal ${won ? `rank-${esc(view.rank || 'B')}` : 'rank-fail'}">
              <span>${won ? esc(view.rank || 'B') : '✕'}</span>
            </div>
            <div class="det-recon-eyebrow">${won ? 'HỒ SƠ ĐÃ PHÁ' : 'CHƯA ĐỦ KẾT LUẬN'}</div>
            <h3 class="det-recon-title">${esc(view.title)}</h3>
            <p class="det-recon-sub">${won ? `${rankLabel(view.rank)} · Dùng ${view.guessHistory.length}/${view.maxAttempts} lần · ${view.hintsShown} gợi ý` : 'Sự thật của hồ sơ mật đã được giải mật'}</p>
          </section>

          <section class="det-card det-sol-grid">
            <div class="det-sol-item">
              <span class="det-sol-lbl">Hung thủ</span>
              <strong>${culprit ? `${esc(culprit.avatar)} ${esc(culprit.name)}` : '—'}</strong>
            </div>
            <div class="det-sol-item">
              <span class="det-sol-lbl">Hung khí</span>
              <strong>${weapon ? `${esc(weapon.icon)} ${esc(weapon.name)}` : '—'}</strong>
            </div>
            <div class="det-sol-item">
              <span class="det-sol-lbl">Bối cảnh</span>
              <strong>${scene ? `${esc(scene.icon)} ${esc(scene.name)}` : '—'}</strong>
            </div>
            <div class="det-sol-item">
              <span class="det-sol-lbl">Động cơ</span>
              <strong>${motive ? `${esc(motive.icon)} ${esc(motive.name)}` : '—'}</strong>
            </div>
          </section>

          <section class="det-card det-explanation-card">
            <div class="det-section-title">Tái hiện toàn bộ sự thật</div>
            <p class="det-explanation-text">${esc(sol.explanation || '')}</p>
          </section>

          <div class="det-recon-actions">
            ${
              nextCase && (!isRoom || isHost)
                ? `<button type="button" class="det-seal-submit-btn is-ready" data-action="switch-case" data-case-id="${esc(nextCase.id)}">
                    Chuyển sang Vụ ${DetectiveEngine.CASES.findIndex((c) => c.id === nextCase.id) + 1}: ${esc(nextCase.title)}
                  </button>`
                : ''
            }
            ${
              !isRoom || isHost
                ? `<button type="button" class="det-cta-soft det-recon-retry" data-action="retry-case">
                    Điều tra lại vụ này
                  </button>`
                : `<div class="det-wait-note">Chờ chủ phòng chọn hồ sơ tiếp theo</div>`
            }
          </div>
        </div>
      `;
    }

    function render(preserveScroll = true) {
      if (destroyed || !currentView) return;
      const oldBody = root.querySelector('.det-body');
      const prevScrollTop = preserveScroll && oldBody ? oldBody.scrollTop : 0;

      const caseNum = Math.max(1, DetectiveEngine.CASES.findIndex((c) => c.id === currentView.caseId) + 1);
      const isEnded = currentView.status !== 'playing';

      const headerBar = `
        <header class="det-header">
          <div class="det-header-left">
            <span class="det-folder-badge">HỒ SƠ #0${caseNum}</span>
            <span class="det-header-title">${esc(currentView.title)}</span>
          </div>
          <div class="det-header-right">
            ${solvedMap[currentView.caseId] ? `<span class="det-solved-chip">Hạng ${esc(solvedMap[currentView.caseId])}</span>` : ''}
            <span class="det-attempt-badge ${currentView.attemptsLeft <= 1 && !isEnded ? 'is-urgent' : ''}">
              ${isEnded ? (currentView.status === 'won' ? 'ĐÃ PHÁ' : 'KHÉP LẠI') : `${currentView.attemptsLeft}/${currentView.maxAttempts} lần`}
            </span>
          </div>
        </header>
      `;

      const noticeHtml = lastNotice
        ? `<div class="det-notice-strip">${esc(lastNotice)}</div>`
        : '';

      if (isEnded) {
        root.innerHTML = `${headerBar}${noticeHtml}<div class="det-body is-recon">${renderReconstruction(currentView)}</div>`;
        emitHud();
        return;
      }

      const tabsHtml = `
        <nav class="det-tabs" role="tablist" aria-label="Các mục hồ sơ">
          ${TAB_DEFS.map((t) => {
            let badge = '';
            if (t.id === 'clues' && currentView.cluesFound.length < currentView.clues.length) {
              badge = `<span class="det-tab-badge">${currentView.clues.length - currentView.cluesFound.length}</span>`;
            } else if (t.id === 'suspects' && currentView.interrogated.length < currentView.suspects.length) {
              badge = `<span class="det-tab-badge">${currentView.suspects.length - currentView.interrogated.length}</span>`;
            } else if (t.id === 'conclude' && currentView.deductions.suspectId && currentView.deductions.weaponId && currentView.deductions.sceneId && currentView.deductions.motiveId) {
              badge = `<span class="det-tab-badge is-ready">!</span>`;
            }
            return `
              <button type="button" role="tab" aria-selected="${activeTab === t.id}"
                class="det-tab-btn ${activeTab === t.id ? 'is-active' : ''}"
                data-action="tab" data-tab="${t.id}">
                <span class="det-tab-ic" aria-hidden="true">${t.icon}</span>
                <span class="det-tab-lbl">${t.label}</span>
                ${badge}
              </button>
            `;
          }).join('')}
        </nav>
      `;

      let bodyContent = '';
      if (activeTab === 'scene') bodyContent = renderSceneTab(currentView);
      else if (activeTab === 'clues') bodyContent = renderCluesTab(currentView);
      else if (activeTab === 'suspects') bodyContent = renderSuspectsTab(currentView);
      else if (activeTab === 'refs') bodyContent = renderRefsTab(currentView);
      else bodyContent = renderConcludeTab(currentView);

      root.innerHTML = `${headerBar}${noticeHtml}${tabsHtml}<div class="det-body">${bodyContent}</div>`;

      const newBody = root.querySelector('.det-body');
      if (newBody && preserveScroll && prevScrollTop > 0) {
        newBody.scrollTop = prevScrollTop;
      }

      emitHud();
    }

    function applyActionLocally(action, actorName = myName, fromRemote = false) {
      if (!state || destroyed) return;
      const prevStatus = state.status;
      let soundToPlay = 'woodTap';
      let noticeMsg = '';
      let scrollReset = false;

      switch (action.type) {
        case 'inspect': {
          const prevCount = state.cluesFound.length;
          state = DetectiveEngine.inspectClue(state, action.clueId);
          if (state.cluesFound.length > prevCount) {
            soundToPlay = 'flip';
            const cl = (DetectiveEngine.getCaseById(state.caseId)?.clues || []).find((c) => c.id === action.clueId);
            if (cl) noticeMsg = `${fromRemote ? actorName + ' đã' : 'Đã'} soi: ${cl.title}`;
          }
          break;
        }
        case 'interrogate': {
          const prevCount = state.interrogated.length;
          state = DetectiveEngine.interrogateSuspect(state, action.suspectId);
          if (state.interrogated.length > prevCount) {
            soundToPlay = 'check';
            const sus = (DetectiveEngine.getCaseById(state.caseId)?.suspects || []).find((s) => s.id === action.suspectId);
            if (sus) noticeMsg = `${fromRemote ? actorName + ' đã' : 'Đã'} chất vấn ${sus.name}!`;
          }
          break;
        }
        case 'hint': {
          const res = DetectiveEngine.revealHint(state);
          state = res.nextState;
          if (!res.exhausted || res.hintsShown > 0) {
            soundToPlay = 'check';
            noticeMsg = `Gợi ý ${res.hintsShown}/${res.maxHints}: ${res.hint}`;
            safeToast(noticeMsg);
          }
          break;
        }
        case 'mark': {
          state = DetectiveEngine.setNoteMark(state, action.key, action.mark);
          soundToPlay = 'woodTap';
          break;
        }
        case 'deduct': {
          state = DetectiveEngine.setDeduction(state, action.field, action.value);
          soundToPlay = 'woodTap';
          break;
        }
        case 'submit': {
          const res = DetectiveEngine.submitDeduction(state, action.choice);
          if (!res.valid) {
            soundToPlay = 'invalid';
            safeToast(res.error || 'Hãy chọn đủ 4 mảnh ghép.');
            safeSound('invalid');
            return;
          }
          state = res.nextState;
          if (res.solved) {
            noticeMsg = `Phá án thành công · Hạng ${res.rank}!`;
            scrollReset = true;
          } else if (res.lost) {
            noticeMsg = `Hết lượt kết luận (Đúng ${res.correctCount}/4 mảnh ghép).`;
            scrollReset = true;
          } else {
            soundToPlay = 'capture';
            noticeMsg = `Kết luận chưa trọn vẹn: Đúng ${res.correctCount}/4 mảnh ghép! Còn ${state.attemptsLeft} lần.`;
            safeToast(noticeMsg);
            safeVibrate([25, 35, 25]);
          }
          break;
        }
        case 'switchCase': {
          state = DetectiveEngine.createInitialState({
            caseId: action.caseId || 'c1',
            difficulty: activeDifficulty
          });
          gameOverFired = false;
          activeTab = 'scene';
          noticeMsg = `Mở hồ sơ: ${DetectiveEngine.getCaseById(state.caseId)?.title || ''}`;
          soundToPlay = 'flip';
          scrollReset = true;
          break;
        }
        case 'restart': {
          const targetId = action.caseId || (config && config.caseId === 'random' ? 'random' : state.caseId);
          state = DetectiveEngine.createInitialState({
            caseId: targetId,
            difficulty: activeDifficulty
          });
          gameOverFired = false;
          activeTab = 'scene';
          noticeMsg = '';
          soundToPlay = 'flip';
          scrollReset = true;
          break;
        }
        default:
          return;
      }

      lastNotice = action.type === 'hint' ? '' : noticeMsg;
      currentView = DetectiveEngine.getPublicView(state);
      safeSound(soundToPlay);
      persistSoloState();
      if (isRoom && isHost) broadcastRoomState(noticeMsg);
      render(!scrollReset);
      triggerGameOverIfNeeded(prevStatus, currentView);
    }

    function dispatchAction(action) {
      if (destroyed) return;
      if (isRoom && !isHost) {
        if (action.type === 'switchCase' || action.type === 'restart') {
          safeToast('Chỉ chủ phòng mới đổi hoặc làm mới hồ sơ.');
          return;
        }
        safeSound('woodTap');
        room.sendAction(action);
        return;
      }
      applyActionLocally(action, myName, false);
    }

    // Event delegation inside root
    function onRootClick(e) {
      const btn = e.target.closest('[data-action]');
      if (!btn || btn.disabled) return;
      const act = btn.dataset.action;

      if (act === 'tab') {
        const nextTab = btn.dataset.tab;
        if (TAB_DEFS.some((t) => t.id === nextTab)) {
          activeTab = nextTab;
          lastNotice = '';
          safeSound('woodTap');
          render(false);
        }
        return;
      }

      if (act === 'inspect-clue') {
        safeVibrate(10);
        dispatchAction({ type: 'inspect', clueId: btn.dataset.clueId });
        return;
      }

      if (act === 'jump-clue') {
        const clueId = btn.dataset.clueId;
        activeTab = 'clues';
        safeSound('flip');
        if (currentView && !currentView.cluesFound.includes(clueId)) {
          dispatchAction({ type: 'inspect', clueId });
        } else {
          render(false);
        }
        return;
      }

      if (act === 'interrogate') {
        safeVibrate(14);
        dispatchAction({ type: 'interrogate', suspectId: btn.dataset.suspectId });
        return;
      }

      if (act === 'mark') {
        safeVibrate(8);
        dispatchAction({ type: 'mark', key: btn.dataset.key, mark: btn.dataset.mark });
        return;
      }

      if (act === 'hint') {
        dispatchAction({ type: 'hint' });
        return;
      }

      if (act === 'submit-deduction') {
        safeVibrate(18);
        dispatchAction({ type: 'submit' });
        return;
      }

      if (act === 'switch-case') {
        dispatchAction({ type: 'switchCase', caseId: btn.dataset.caseId });
        return;
      }

      if (act === 'retry-case') {
        dispatchAction({ type: 'restart', caseId: currentView ? currentView.caseId : 'c1' });
      }
    }

    function onRootChange(e) {
      const sel = e.target.closest('select[data-deduct-field]');
      if (!sel) return;
      dispatchAction({
        type: 'deduct',
        field: sel.dataset.deductField,
        value: sel.value
      });
    }

    root.addEventListener('click', onRootClick);
    root.addEventListener('change', onRootChange);

    // Room synchronization listeners
    if (isRoom) {
      if (isHost) {
        const offAction = room.onAction((fromId, action) => {
          if (destroyed || !action || typeof action !== 'object') return;
          if (action.type === 'switchCase' || action.type === 'restart') return;
          const peer = (room.players || []).find((p) => p.id === fromId);
          applyActionLocally(action, (peer && peer.name) || 'Đồng đội', true);
        });
        const offPlayers = room.onPlayersChange(() => {
          if (destroyed) return;
          broadcastRoomState('');
          emitHud();
        });
        roomUnsubList.push(offAction, offPlayers);
        broadcastRoomState('');
      } else {
        const offView = room.onView((payload) => {
          if (destroyed || !payload || !payload.view) return;
          const prevStatus = currentView ? currentView.status : 'playing';
          const prevCaseId = currentView ? currentView.caseId : '';
          currentView = payload.view;
          if (payload.solvedMap && typeof payload.solvedMap === 'object') {
            solvedMap = { ...solvedMap, ...payload.solvedMap };
          }
          if (prevCaseId && prevCaseId !== currentView.caseId) {
            gameOverFired = false;
            activeTab = 'scene';
          }
          if (currentView.status === 'playing' && prevStatus !== 'playing') {
            gameOverFired = false;
          }
          if (payload.eventNote) {
            lastNotice = payload.eventNote;
            safeToast(payload.eventNote);
          }
          render(prevCaseId === currentView.caseId);
          triggerGameOverIfNeeded(prevStatus, currentView);
        });
        roomUnsubList.push(offView);
      }
    } else {
      persistSoloState();
    }

    render(false);

    return {
      hint() {
        if (!currentView || currentView.status !== 'playing') return;
        dispatchAction({ type: 'hint' });
        if (activeTab !== 'scene' && currentView.hintsShown <= currentView.maxHints) {
          // Keep current tab so players can immediately apply the hint toast
        }
      },
      restart() {
        if (isRoom && !isHost) {
          safeToast('Chỉ chủ phòng mới làm mới được ván.');
          return;
        }
        dispatchAction({ type: 'restart' });
      },
      destroy() {
        destroyed = true;
        root.removeEventListener('click', onRootClick);
        root.removeEventListener('change', onRootChange);
        for (const unsub of roomUnsubList) {
          try { if (typeof unsub === 'function') unsub(); } catch { /* ignore */ }
        }
        roomUnsubList = [];
        container.innerHTML = '';
      }
    };
  }

  return {
    id: 'detective',
    name: 'Hồ Sơ Trinh Thám',
    subtitle: 'Soi chứng cứ, hung khí & lời khai phá án',
    category: 'mystery',
    categories: ['mystery', 'strategy', 'party'],
    playersLabel: '1–4 người',
    durationLabel: '10–25 phút',
    accentColor: '#6D442B',
    supportsRoom: true,
    minRoomPlayers: 1,
    maxRoomPlayers: 4,
    iconSvg: EMBLEM_SVG,
    rulesHtml,
    setupOptions,
    mount
  };
})();
