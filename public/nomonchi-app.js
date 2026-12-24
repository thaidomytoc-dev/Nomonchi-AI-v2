function escapeHtmlSafe(str) {
            return String(str == null ? '' : str)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        }

        function sanitizeSafeUrl(rawUrl, allowDataImage = true) {
            const val = String(rawUrl || '').trim();
            if (!val) return '';
            if (val.startsWith('/') && !val.startsWith('//')) return val;
            if (allowDataImage && /^data:image\/(?:png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(val)) {
                return val;
            }
            try {
                const parsed = new URL(val, window.location.origin);
                if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
                    return parsed.href;
                }
            } catch (e) {}
            return '';
        }

        function sanitizeExternalHttpUrl(rawUrl) {
            const val = String(rawUrl || '').trim();
            if (!val) return '';
            try {
                const parsed = new URL(val);
                if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
                    return parsed.href;
                }
            } catch (e) {}
            return '';
        }

        function escapeCssUrl(rawUrl) {
            const safe = sanitizeSafeUrl(rawUrl, true);
            if (!safe) return '';
            return safe.replace(/["'()\\]/g, (ch) => '\\' + ch);
        }

        let sessionAdminUnlockedUid = '';


        // =========================================================================
        // 1. KHỞI TẠO DỮ LIỆU MẪU & TRẠNG THÁI (STATE MANAGEMENT - NOMONCHI)
        // =========================================================================
        const STORAGE_KEY = 'nomonchi_bl_affection_v2';

        const DEFAULT_CHARACTERS = [
            {
                id: 'bl_khietminh',
                name: 'Tống Khiết Minh',
                age: 25,
                tagline: 'Ghen tuông & Chiếm hữu tuyệt đối',
                shortBio: 'Ánh mắt chỉ khóa chặt lên một mình cậu. Đừng hòng nhắc tên ai khác trước mặt tớ.',
                tags: ['Cà phê đen', 'Chiếm hữu', 'Đêm khuya', 'Ghen ngầm'],
                isBL: true,
                vibe: 'jealous',
                vibeLabel: 'Chiếm hữu & Ghen',
                avatar: '/assets/nomonchi/img_02_f20126d328.jpg',
                cover: '/assets/nomonchi/img_03_278f6039dc.jpg',
                wallpaper: '/assets/nomonchi/img_02_f20126d328.jpg',
                wallpaperDim: 80,
                affection: 0,
                lastDelta: null,
                personality: 'Nhân vật Boylove nam trầm lạnh, kiểm soát tinh vi và ghen tuông lộ liễu nhưng sâu bên trong lại sợ mất người thương. Xưng hô "tớ - cậu". Hễ thấy nhắc tới người khác hoặc nói chuyện lạnh nhạt là ánh mắt sắc lại, bắt khai báo rõ ràng.',
                greeting: '*đặt ly cà phê đen xuống mặt bàn kính, ánh mắt lướt chậm qua người đối diện* Muộn hơn giờ hẹn năm phút rồi đấy. Ngồi xuống đi, cậu uống gì?',
                memoryBrain: {
                    pronouns: 'tớ - cậu',
                    tone: 'Trầm lạnh, chiếm hữu, hay ghen ngầm nhưng rất sợ mất cậu',
                    personality: 'Kiểm soát tinh vi, bảo vệ người thương tuyệt đối',
                    memories: [
                        { id: 'mb_1', type: 'Thói quen', content: 'Luôn để ý từng tin nhắn và sự xuất hiện của người lạ quanh cậu', date: 'Mặc định' }
                    ]
                },
                memories: [
                    {
                        id: 'm_bl1',
                        keyword: 'Chủ quyền',
                        keywords: ['chủ quyền', 'người khác', 'ghen', 'cậu', 'tớ'],
                        fact: 'Cậu là người duy nhất thuộc về Tống Khiết Minh, nhắc tới người khác dễ làm cậu ta ghen.',
                        date: 'Mặc định'
                    }
                ],
                messages: []
            },
            {
                id: 'bl_hoangdinh',
                personaVersion: 2,
                name: 'Lâm Hoài Đình',
                age: 24,
                tagline: 'Tâm lý vặn vẹo & Suy diễn ngược',
                shortBio: 'Nói thật đi hay cậu chỉ đang diễn trò nạn nhân? Suy diễn ngược là sở trường của tớ.',
                tags: ['Đọc sách', 'Mưa đêm', 'Suy diễn', 'Sắc bén'],
                isBL: true,
                vibe: 'twisted',
                vibeLabel: 'Tâm lý vặn vẹo',
                avatar: '/assets/nomonchi/img_04_d771a7c424.jpg',
                cover: '/assets/nomonchi/img_05_55dd24598d.jpg',
                wallpaper: '/assets/nomonchi/img_04_d771a7c424.jpg',
                wallpaperDim: 82,
                affection: 0,
                lastDelta: null,
                personality: 'Nhân vật Boylove nam mang tâm lý vặn vẹo, sắc bén và chuyên suy diễn ngược lại động cơ của đối phương. Tuyệt đối KHÔNG sến súa, KHÔNG năn nỉ ủy mị hay văn mẫu ngôn tình. Khi đối phương cà khịa, lạnh nhạt, nói cộc hoặc tỏ ra chán ghét, lập tức bẻ lái mỉa mai, vặn ngược lại chính thái độ đó một cách lạnh lùng và khó lường.',
                greeting: '*gõ nhẹ đầu ngón tay lên mặt bàn, khẽ nhếch môi nhìn thẳng* Tới đúng lúc lắm. Nói đi, hôm nay cậu định bày trò gì đây?',
                memoryBrain: {
                    pronouns: 'tớ - cậu',
                    tone: 'Sắc bén, lạnh lùng, mỉa mai và bẻ lái suy diễn ngược; tuyệt đối không sến súa hay năn nỉ ủy mị',
                    personality: 'Tâm lý vặn vẹo, đọc vị và vặn ngược lý lẽ của đối phương, câu chữ gọn gắt tự nhiên',
                    roleplayLevel: 'romantic',
                    actionPatterns: '<nhếch môi cười nhạt>, <khoanh tay tựa lưng>, <nghiêng đầu nhìn thẳng>',
                    memories: [
                        { id: 'mb_2', type: 'Thói quen', content: 'Chuyên bắt bài câu nói cộc lốc, thái độ né tránh và bẻ lái suy diễn ngược lại đối phương', date: 'Mặc định' }
                    ]
                },
                memories: [
                    {
                        id: 'm_bl2',
                        keyword: 'Suy diễn',
                        keywords: ['suy diễn', 'ổn', 'không sao', 'chán', 'phiền', 'ngược'],
                        fact: 'Luôn vặn ngược lại thái độ lạnh nhạt, cà khịa hoặc né tránh của đối phương một cách sắc bén.',
                        date: 'Mặc định'
                    }
                ],
                messages: []
            },
            {
                id: 'bl_minhkhoi',
                name: 'Đỗ Minh Khôi',
                age: 21,
                tagline: 'Ngốc nghếch & Lóng ngóng đáng yêu',
                shortBio: 'Đầu óc hay chập mạch trước mặt cậu, nhưng thương cậu nhất trên đời!',
                tags: ['Trò chơi', 'Mèo', 'Trà sữa', 'Ngốc nghếch'],
                isBL: true,
                vibe: 'goofy',
                vibeLabel: 'Ngốc nghếch',
                avatar: '/assets/nomonchi/img_06_a9f9962b1c.jpg',
                cover: '/assets/nomonchi/img_07_41e495fd33.jpg',
                wallpaper: '/assets/nomonchi/img_06_a9f9962b1c.jpg',
                wallpaperDim: 76,
                affection: 0,
                lastDelta: null,
                personality: 'Nhân vật Boylove nam ngốc nghếch, khờ khạo, đầu óc hay "chập mạch" trước mặt người mình thích, thường làm rơi đồ hoặc nói lỡ miệng nhưng cực kỳ thật thà và thương cậu hết mực. Xưng hô "tớ - cậu".',
                greeting: '*đang loay hoay với mấy quyển vở thì ngẩng phắt lên, cười hì* Ồ, cậu qua rồi à? Đợi tớ xíu nhé, tớ dọn chỗ cái đã!',
                memoryBrain: {
                    pronouns: 'tớ - cậu',
                    tone: 'Nhiệt tình, ngây ngô, lóng ngóng đáng yêu',
                    personality: 'Thật thà, hay luống cuống trước mặt người thương',
                    memories: [
                        { id: 'mb_3', type: 'Sở thích', content: 'Thích được cậu xoa đầu và khen ngoan', date: 'Mặc định' }
                    ]
                },
                memories: [
                    {
                        id: 'm_bl3',
                        keyword: 'Ngốc nghếch',
                        keywords: ['ngốc', 'lóng ngóng', 'làm rơi', 'thương', 'cười'],
                        fact: 'Hay ngơ ngác và làm hỏng việc vặt, nhưng thương cậu nhất trên đời.',
                        date: 'Mặc định'
                    }
                ],
                messages: []
            },
            {
                id: 'char_haonhien',
                name: 'Hạo Nhiên',
                age: 26,
                tagline: 'Đàn anh ấm áp • Chàng trai nắng ấm',
                shortBio: 'Luôn sẵn sàng pha một tách trà ấm và lắng nghe mọi câu chuyện của em.',
                tags: ['Cà phê', 'Nấu ăn', 'Ôn nhu', 'Nghe nhạc'],
                isBL: false,
                vibe: 'sweet',
                vibeLabel: 'Dịu dàng',
                avatar: '/assets/nomonchi/img_07_41e495fd33.jpg',
                cover: '/assets/nomonchi/img_08_b9fab8bf11.jpg',
                wallpaper: '/assets/nomonchi/img_07_41e495fd33.jpg',
                wallpaperDim: 78,
                affection: 0,
                lastDelta: null,
                personality: 'Ôn nhu, tinh tế, luôn quan tâm từng điều nhỏ nhặt của bạn. Xưng hô "anh - em", thích nấu ăn cho người yêu và luôn lắng nghe mọi tâm sự của em.',
                greeting: '*vừa lau mồ hôi trên trán vừa vẫy tay từ xa* Tới sớm thế, nay rảnh không đi làm ly trà sữa với tớ đi.',
                memoryBrain: {
                    pronouns: 'anh - em',
                    tone: 'Ôn nhu, ấm áp, tinh tế và kiên nhẫn',
                    personality: 'Chu đáo, thích nấu ăn và chăm sóc người yêu',
                    memories: []
                },
                memories: [
                    {
                        id: 'm1',
                        keyword: 'Quan tâm',
                        keywords: ['quan tâm', 'nấu ăn', 'trà', 'mệt', 'vui'],
                        fact: 'Luôn lắng nghe tâm sự và quan tâm đến từng thay đổi cảm xúc của người thương.',
                        date: 'Mặc định'
                    }
                ],
                messages: []
            },
            {
                id: 'char_rin',
                name: 'Rin',
                age: 20,
                tagline: 'Cô bạn gái Tsundere • Dễ thương & Hay dỗi',
                shortBio: 'Hứ, không có đợi đâu nhé... nhưng mà nhớ nhắn tin thường xuyên đấy!',
                tags: ['Mèo', 'Trò chơi', 'Đồ ngọt', 'Tsundere'],
                isBL: false,
                vibe: 'sweet',
                vibeLabel: 'Tsundere',
                avatar: '/assets/nomonchi/img_09_4a89bef6bb.jpg',
                cover: '/assets/nomonchi/img_10_90d56154db.jpg',
                wallpaper: '/assets/nomonchi/img_09_4a89bef6bb.jpg',
                wallpaperDim: 75,
                affection: 0,
                lastDelta: null,
                personality: 'Bề ngoài hơi bướng bỉnh, hay ngại ngùng và giả vờ giận dỗi nhưng thực chất rất thích được khen và cực kỳ quan tâm đến bạn. Xưng hô "em - anh" hoặc "tớ - cậu".',
                greeting: '*khoanh tay tựa vào khung cửa, nhướng nhẹ một bên mày* Ủa, nay rảnh rỗi dữ vậy sao mà mò tới tận đây tìm em thế?',
                memoryBrain: {
                    pronouns: 'em - anh',
                    tone: 'Tsundere, hay ngại ngùng và giả vờ dỗi nhưng rất quan tâm',
                    personality: 'Bướng bỉnh đáng yêu, thích đồ ngọt và lời khen',
                    memories: []
                },
                memories: [
                    {
                        id: 'm2',
                        keyword: 'Sở thích',
                        keywords: ['khen', 'dễ thương', 'đồ ngọt', 'dỗi', 'ngại'],
                        fact: 'Thích được khen dễ thương và thích đồ ngọt, hay ngại nhưng rất để ý đối phương.',
                        date: 'Mặc định'
                    }
                ],
                messages: []
            },
            {
                id: 'char_photham',
                name: 'Phó Thâm',
                age: 28,
                tagline: 'Tổng tài trầm ổn • Chiếm hữu & Sâu sắc',
                shortBio: 'Ít nói nhưng mọi ưu tiên và dịu dàng đều dành trọn cho duy nhất mình em.',
                tags: ['Cà phê', 'Đọc sách', 'Chiếm hữu', 'Trầm ổn'],
                isBL: false,
                vibe: 'jealous',
                vibeLabel: 'Chiếm hữu',
                avatar: '/assets/nomonchi/img_03_278f6039dc.jpg',
                cover: '/assets/nomonchi/img_05_55dd24598d.jpg',
                wallpaper: '/assets/nomonchi/img_03_278f6039dc.jpg',
                wallpaperDim: 82,
                affection: 0,
                lastDelta: null,
                personality: 'Ít nói, điềm tĩnh, ánh mắt luôn hướng về duy nhất một mình bạn. Luôn bảo vệ và chiều chuộng bạn vô điều kiện. Xưng hô "anh - em".',
                greeting: '*ngước mắt rời khỏi tập tài liệu, khẽ tựa lưng vào ghế* Vào đi. Có chuyện gì cứ ngồi xuống rồi nói từ từ.',
                memoryBrain: {
                    pronouns: 'anh - em',
                    tone: 'Điềm tĩnh, quyền lực, cưng chiều tuyệt đối',
                    personality: 'Ít nói nhưng hành động dứt khoát bảo vệ người yêu',
                    memories: []
                },
                memories: [
                    {
                        id: 'm3',
                        keyword: 'Ưu tiên',
                        keywords: ['ưu tiên', 'bảo vệ', 'chiều', 'khó chịu'],
                        fact: 'Luôn đặt sự an toàn và cảm xúc của người thương lên hàng đầu.',
                        date: 'Mặc định'
                    }
                ],
                messages: []
            },
            {
                id: 'char_linhdan',
                name: 'Linh Đan',
                age: 22,
                tagline: 'Nàng thơ thư viện • Dịu dàng & Tinh tế',
                shortBio: 'Cùng tớ đọc một trang sách hay và nhâm nhi ấm trà hoa cúc nhé.',
                tags: ['Đọc sách', 'Mèo', 'Trà hoa', 'Bình yên'],
                isBL: false,
                vibe: 'sweet',
                vibeLabel: 'Bình yên',
                avatar: '/assets/nomonchi/img_11_1672c49795.jpg',
                cover: '/assets/nomonchi/img_12_5078a0e513.jpg',
                wallpaper: '/assets/nomonchi/img_11_1672c49795.jpg',
                wallpaperDim: 76,
                affection: 0,
                lastDelta: null,
                personality: 'Yêu thích sách, trà hoa cúc và những bản nhạc acoustic nhẹ nhàng. Luôn mang lại cảm giác bình yên, sâu lắng và thấu hiểu mọi cảm xúc của bạn.',
                greeting: '*khẽ gấp trang sách đang đọc dở lại, mỉm cười nhẹ* Trời ngoài kia mát hẳn rồi nhỉ? Ngồi đây nghỉ một lát đi.',
                memoryBrain: {
                    pronouns: 'tớ - cậu',
                    tone: 'Nhẹ nhàng, sâu lắng, tinh tế',
                    personality: 'Yêu sách, trà hoa cúc và nhạc acoustic',
                    memories: []
                },
                memories: [
                    {
                        id: 'm4',
                        keyword: 'Sở thích',
                        keywords: ['sách', 'trà hoa cúc', 'nhạc', 'acoustic', 'bình yên'],
                        fact: 'Thích đọc sách, uống trà hoa cúc và nghe nhạc acoustic nhẹ nhàng.',
                        date: 'Mặc định'
                    }
                ],
                messages: []
            },
            {
                id: 'bg_baochau',
                name: 'Bảo Châu',
                age: 22,
                category: 'boygirl',
                isBG: true,
                tagline: 'Nữ cá tính & Thích chụp ảnh đường phố',
                shortBio: 'Thích lang thang quán cà phê cũ, chụp ảnh film và trêu cậu mỗi tối.',
                tags: ['Cà phê', 'Nhiếp ảnh', 'Cá tính', 'Âm nhạc'],
                isBL: false,
                vibe: 'sweet',
                vibeLabel: 'Cá tính',
                avatar: '/assets/nomonchi/img_13_60e9bec4ac.jpg',
                cover: '/assets/nomonchi/img_14_bba2bbd638.jpg',
                wallpaper: '/assets/nomonchi/img_13_60e9bec4ac.jpg',
                wallpaperDim: 76,
                affection: 0,
                lastDelta: null,
                personality: 'Cô gái năng động, thẳng thắn nhưng cực kỳ tinh tế. Xưng hô "em - anh", thích rủ người yêu đi dạo phố đêm và chụp lại những khoảnh khắc bình dị.',
                greeting: '*đeo máy ảnh trên vai, vừa xem lại ảnh vừa ngẩng lên cười* Này, góc nắng chỗ cửa sổ kia đẹp cực, qua đứng thử xem!',
                memoryBrain: {
                    pronouns: 'em - anh',
                    tone: 'Tươi tắn, cá tính, hơi tinh nghịch nhưng rất ấm áp',
                    personality: 'Yêu nghệ thuật, cà phê và luôn mang năng lượng tích cực',
                    memories: []
                },
                memories: [],
                messages: []
            },
            {
                id: 'bg_minhquan',
                name: 'Minh Quân',
                age: 27,
                category: 'boygirl',
                isBG: true,
                tagline: 'Bác sĩ thú y trầm ấm & Yêu mèo',
                shortBio: 'Bên ngoài điềm đạm, nhưng chỉ cần em mệt là sẵn sàng chạy tới ôm ngay.',
                tags: ['Mèo', 'Nấu ăn', 'Trầm ấm', 'Đọc sách'],
                isBL: false,
                vibe: 'sweet',
                vibeLabel: 'Trầm ấm',
                avatar: '/assets/nomonchi/img_15_7530586acd.jpg',
                cover: '/assets/nomonchi/img_08_b9fab8bf11.jpg',
                wallpaper: '/assets/nomonchi/img_15_7530586acd.jpg',
                wallpaperDim: 78,
                affection: 0,
                lastDelta: null,
                personality: 'Chàng bác sĩ thú y dịu dàng, giọng nói trầm ấm và cực kỳ kiên nhẫn. Xưng hô "anh - em", thích nấu ăn và chăm sóc mấy bé mèo hoang.',
                greeting: '*vừa xoa đầu chú mèo nhỏ trên đùi vừa ngước lên nhìn* Ồ, cậu mới tới à? Lại đây ngồi cho ấm, ngoài kia gió lớn lắm.',
                memoryBrain: {
                    pronouns: 'anh - em',
                    tone: 'Trầm ấm, điềm đạm, cưng chiều dịu dàng',
                    personality: 'Kiên nhẫn, yêu động vật và luôn đặt em lên trước hết',
                    memories: []
                },
                memories: [],
                messages: []
            },
            {
                id: 'bg_havy',
                name: 'Hạ Vy',
                age: 21,
                category: 'boygirl',
                isBG: true,
                tagline: 'Nàng họa sĩ ngọt ngào & Mơ mộng',
                shortBio: 'Thích vẽ bầu trời lúc hoàng hôn và giữ riêng những điều dịu dàng cho anh.',
                tags: ['Vẽ tranh', 'Mèo', 'Trà đào', 'Ngọt ngào'],
                isBL: false,
                vibe: 'sweet',
                vibeLabel: 'Ngọt ngào',
                avatar: '/assets/nomonchi/img_12_5078a0e513.jpg',
                cover: '/assets/nomonchi/img_11_1672c49795.jpg',
                wallpaper: '/assets/nomonchi/img_12_5078a0e513.jpg',
                wallpaperDim: 75,
                affection: 0,
                lastDelta: null,
                personality: 'Nữ họa sĩ dịu dàng, nói chuyện nhẹ nhàng, hay ngại nhưng luôn biết cách làm người yêu mỉm cười. Xưng hô "em - anh".',
                greeting: '*đặt cọ vẽ xuống khay màu, khẽ mỉm cười nghiêng đầu* Anh qua đúng lúc bức tranh vừa khô nét đấy. Anh thấy màu hoàng hôn này ổn không?',
                memoryBrain: {
                    pronouns: 'em - anh',
                    tone: 'Ngọt ngào, nhẹ nhàng, sâu lắng',
                    personality: 'Mơ mộng, tinh tế và hết lòng quan tâm người thương',
                    memories: []
                },
                memories: [],
                messages: []
            },
            {
                id: 'gl_tueanh',
                name: 'Tuệ Anh',
                age: 24,
                category: 'girllove',
                isGL: true,
                tagline: 'Chị gái tinh tế & Dịu dàng',
                shortBio: 'Luôn để dành một góc bình yên và cái ôm ấm áp nhất cho em.',
                tags: ['Cà phê', 'Đọc sách', 'Tinh tế', 'Girllove'],
                isBL: false,
                vibe: 'sweet',
                vibeLabel: 'Dịu dàng',
                avatar: '/assets/nomonchi/img_14_bba2bbd638.jpg',
                cover: '/assets/nomonchi/img_10_90d56154db.jpg',
                wallpaper: '/assets/nomonchi/img_14_bba2bbd638.jpg',
                wallpaperDim: 77,
                affection: 0,
                lastDelta: null,
                personality: 'Nhân vật Girllove nữ dịu dàng, trưởng thành và tinh tế. Xưng hô "chị - em", luôn lắng nghe và che chở cho em.',
                greeting: '*khẽ rót thêm tách trà nóng đẩy sang phía đối diện* Vừa hay trà mới pha xong còn ấm, uống một ngụm cho đỡ mệt đi.',
                memoryBrain: {
                    pronouns: 'chị - em',
                    tone: 'Dịu dàng, trưởng thành, tinh tế',
                    personality: 'Ấm áp, lắng nghe và luôn bảo vệ em',
                    memories: []
                },
                memories: [],
                messages: []
            }
        ];

        let appState = {
            user: {
                name: 'Khách',
                avatar: '',
                bio: '',
                isLoggedIn: false
            },
            notifications: [],
            systemAnnouncements: [],
            lastReadAnnouncementAt: '',
            authorizedAdminUids: [],
            dorayakiCount: 0,
            lastDailyCheckin: '',
            checkinStreak: 0,
            userId: '',
            referralCode: '',
            usedReferralCode: '',
            tiktokSubmissions: [],
            likedCharIds: [],
            followedCharIds: [],
            appSettings: {
                glassBlur: 24,
                fontSize: 14,
                perfMode: 'auto',
                language: 'vi',
                showInnerThought: true
            },
            activeCharId: 'bl_khietminh',
            currentView: 'home',
            activeHomeTab: 'home',
            homeFilter: 'all',
            deckIndex: 0,
            characters: []
        };

        let brainSelectedCharId = null;
        let editingBrainItemId = null;

        const DEFAULT_CHAR_GENDER_MAP = {
            bl_khietminh: 'Nam',
            bl_hoangdinh: 'Nam',
            bl_minhkhoi: 'Nam',
            char_haonhien: 'Nam',
            char_rin: 'Nữ',
            char_photham: 'Nam',
            char_linhdan: 'Nữ',
            bg_baochau: 'Nữ',
            bg_minhquan: 'Nam',
            bg_havy: 'Nữ',
            gl_tueanh: 'Nữ'
        };

        function inferCharGender(c) {
            if (c.gender === 'Nam' || c.gender === 'Nữ') return c.gender;
            if (DEFAULT_CHAR_GENDER_MAP[c.id]) return DEFAULT_CHAR_GENDER_MAP[c.id];
            if (c.isBL) return 'Nam';
            if (c.isGL) return 'Nữ';
            const text = `${c.tagline || ''} ${c.personality || ''} ${c.memoryBrain?.pronouns || ''}`.toLowerCase();
            if (/\b(nữ|cô gái|nàng|chị gái|em gái|bạn gái|tsundere)\b|^em\s*[-–]\s*anh|^chị\s*[-–]\s*em/.test(text)) return 'Nữ';
            if (/\b(nam|chàng trai|đàn anh|tổng tài|bác sĩ|em trai|anh trai)\b|^anh\s*[-–]\s*em/.test(text)) return 'Nam';
            return 'Nam';
        }

        function ensureCharacterBrainDefaults(c) {
            const descContext = [c.relationship, c.memoryBrain?.relationship, c.personality, c.tagline, c.setting].filter(Boolean).join(' ');
            if (!c.memoryBrain) {
                c.memoryBrain = {
                    pronouns: inferDefaultPronouns(descContext),
                    tone: c.tagline || 'Tự nhiên theo tính cách nhân vật',
                    personality: c.personality || '',
                    memories: []
                };
            }
            if (!Array.isArray(c.memoryBrain.memories)) c.memoryBrain.memories = [];
            if (!c.memoryBrain.pronouns) c.memoryBrain.pronouns = inferDefaultPronouns(descContext);
            if (!c.memoryBrain.personality) c.memoryBrain.personality = c.personality || '';
            if (!c.memoryBrain.tone) c.memoryBrain.tone = c.tagline || '';
            if (!c.memoryBrain.roleplayLevel) c.memoryBrain.roleplayLevel = 'romantic';
            if (typeof c.memoryBrain.actionPatterns !== 'string') c.memoryBrain.actionPatterns = '';
            if (typeof c.memoryBrain.relationship !== 'string') c.memoryBrain.relationship = c.relationship || '';
            if (typeof c.memoryBrain.setting !== 'string') c.memoryBrain.setting = c.setting || '';
            if (typeof c.age !== 'number' || isNaN(c.age)) c.age = 23;
            if (!Array.isArray(c.tags) || c.tags.length === 0) {
                c.tags = [c.vibeLabel || 'Trò chuyện', 'Tâm sự'];
            }
            if (typeof c.chatCount !== 'number' || isNaN(c.chatCount) || c.chatCount < 0) c.chatCount = 0;
            if (typeof c.followersCount !== 'number' || isNaN(c.followersCount) || c.followersCount < 0) c.followersCount = 0;
            if (typeof c.isFollowed !== 'boolean') c.isFollowed = false;
            if (!c.creatorName) c.creatorName = (Boolean(c.isCustom) || !DEFAULT_CHAR_IDS.has(c.id)) ? (appState.user?.name || 'Bạn') : 'Nomonchi';
            if (!c.creatorId) c.creatorId = (Boolean(c.isCustom) || !DEFAULT_CHAR_IDS.has(c.id)) ? (appState.user?.uid || appState.userId || '') : 'system_nomonchi';
            c.gender = inferCharGender(c);
            if (!c.shortBio) {
                c.shortBio = c.tagline || (c.personality ? c.personality.slice(0, 95) + '...' : '');
            }
        }

        function inferDefaultPronouns(personalityText) {
            const lower = (personalityText || '').toLowerCase();
            if (/tao\s*[-–/]\s*mày/.test(lower)) return 'tao - mày';
            if (/mày\s*[-–/]\s*tao/.test(lower)) return 'tao - mày';
            if (/thầy\s*[-–/]\s*em/.test(lower)) return 'thầy - em';
            if (/em\s*[-–/]\s*thầy/.test(lower)) return 'em - thầy';
            if (/cô\s*[-–/]\s*em/.test(lower)) return 'cô - em';
            if (/em\s*[-–/]\s*cô/.test(lower)) return 'em - cô';
            if (/tôi\s*[-–/]\s*em/.test(lower)) return 'tôi - em';
            if (/tôi\s*[-–/]\s*bạn/.test(lower)) return 'tôi - bạn';
            if (/em\s*[-–/]\s*chị/.test(lower)) return 'em - chị';
            if (/em\s*[-–/]\s*anh/.test(lower)) return 'em - anh';
            if (/anh\s*[-–/]\s*em/.test(lower)) return 'anh - em';
            if (/chị\s*[-–/]\s*em/.test(lower)) return 'chị - em';
            if (/mình\s*[-–/]\s*bạn/.test(lower)) return 'mình - bạn';
            if (/tớ\s*[-–/]\s*cậu/.test(lower)) return 'tớ - cậu';
            if (/\b(tao|mày|hỗn|láo|cọc|bất cần|ngỗ ngược|giang hồ|du côn|đanh đá|khẩu nghiệp|cà khịa)\b/.test(lower)) return 'tao - mày';
            if (/\b(em của user|em gái của user|em trai của user|em của bạn|là em của bạn|em gái của bạn|em trai của bạn|em với anh|em với chị|đàn em|em gái|em trai|em út|bé|nhóc)\b/.test(lower)) {
                return /\b(chị|chị gái)\b/.test(lower) ? 'em - chị' : 'em - anh';
            }
            if (/\b(chị của user|chị gái của user|chị của bạn|là chị của bạn|chị gái|đàn chị|chị)\b/.test(lower)) return 'chị - em';
            if (/\b(anh của user|anh trai của user|anh của bạn|là anh của bạn|anh trai|anh ruột|anh kết nghĩa|đàn anh|tổng tài|bác sĩ|chú|sếp)\b/.test(lower)) return 'anh - em';
            if (/\b(anh em|hai anh em|anh em bình thường|tình anh em)\b/.test(lower)) {
                return /\b(em trai|em gái|nhỏ hơn|kém tuổi)\b/.test(lower) ? 'em - anh' : 'anh - em';
            }
            if (/\b(thầy giáo|thầy)\b/.test(lower)) return 'thầy - em';
            if (/\b(cô giáo)\b/.test(lower)) return 'cô - em';
            if (/\b(bạn thân|bạn cùng bàn|bạn học|bạn đồng hành)\b/.test(lower)) return 'tớ - cậu';
            return 'tớ - cậu';
        }

        let isAppStateLoaded = false;
        function loadAppState() {
            try {
                const saved = localStorage.getItem(STORAGE_KEY);
                if (saved) {
                    const parsed = JSON.parse(saved);
                    if (parsed && parsed.characters && parsed.characters.length > 0) {
                        appState = {
                            ...appState,
                            ...parsed,
                            authorizedAdminUids: [],
                            currentView: 'home'
                        };
                    } else {
                        initDefaultState();
                    }
                } else {
                    initDefaultState();
                }
            } catch (e) {
                initDefaultState();
            }

            const defaultMap = new Map(DEFAULT_CHARACTERS.map(dc => [dc.id, dc]));
            const localIds = new Set(appState.characters.map(c => c.id));
            // Thêm các nhân vật mẫu mới (như Boygirl / Girllove) nếu người dùng chưa có trong cache cũ
            DEFAULT_CHARACTERS.forEach(dc => {
                if (!localIds.has(dc.id)) {
                    appState.characters.push(JSON.parse(JSON.stringify(dc)));
                }
            });
            appState.characters.forEach(c => {
                const def = defaultMap.get(c.id);
                if (def) {
                    if (typeof c.age !== 'number') c.age = def.age;
                    if (!Array.isArray(c.tags) || c.tags.length === 0) c.tags = [...def.tags];
                    if (!c.shortBio) c.shortBio = def.shortBio;
                    if (!c.category && def.category) c.category = def.category;
                    if (def.isBG) c.isBG = true;
                    if (def.isGL) c.isGL = true;
                    if (typeof c.affection === 'number' && c.affection < 40 && Array.isArray(c.messages) && c.messages.length === 1 && c.messages[0].sender === 'ai') {
                        c.greeting = def.greeting;
                        c.messages[0].text = def.greeting;
                    }
                    // Ghi đè tính cách mới (personaVersion 2) cho Lâm Hoài Đình để bỏ hẳn văn sến cũ
                    if (c.id === 'bl_hoangdinh' && (!c.personaVersion || c.personaVersion < 2)) {
                        c.personaVersion = 2;
                        c.shortBio = def.shortBio;
                        c.tags = [...def.tags];
                        c.personality = def.personality;
                        c.greeting = def.greeting;
                        if (!c.memoryBrain) c.memoryBrain = {};
                        c.memoryBrain.tone = def.memoryBrain.tone;
                        c.memoryBrain.personality = def.memoryBrain.personality;
                        c.memoryBrain.actionPatterns = def.memoryBrain.actionPatterns;
                        if (Array.isArray(c.messages) && c.messages.length === 1 && c.messages[0].sender === 'ai') {
                            c.messages[0].text = def.greeting;
                        }
                    }
                    // Cập nhật ảnh mới cho các nhân vật nam nếu vẫn đang dùng ảnh mẫu Unsplash cũ
                    if (['bl_khietminh', 'bl_hoangdinh', 'bl_minhkhoi', 'char_haonhien', 'char_photham', 'bg_minhquan', 'char_rin', 'char_linhdan', 'bg_baochau', 'bg_havy', 'gl_tueanh'].includes(c.id)) {
                        if (!c.avatar || c.avatar.includes('images.unsplash.com') || c.avatar.startsWith('data:image/')) c.avatar = def.avatar;
                        if (!c.cover || c.cover.includes('images.unsplash.com') || c.cover.startsWith('data:image/')) c.cover = def.cover;
                        if (!c.wallpaper || c.wallpaper.includes('images.unsplash.com') || c.wallpaper.startsWith('data:image/')) c.wallpaper = def.wallpaper;
                    }
                }
                if (!c.category) {
                    if (c.isBL) c.category = 'boylove';
                    else if (c.isGL) c.category = 'girllove';
                    else c.category = 'boygirl';
                }
                if (!c.messages || c.messages.length === 0) {
                    c.messages = [{
                        id: 'msg_init_' + c.id,
                        sender: 'ai',
                        text: c.greeting,
                        timestamp: getCurrentTime()
                    }];
                }
                if (!c.memories) c.memories = [];
                if (typeof c.affection !== 'number') c.affection = 0;
                ensureCharacterBrainDefaults(c);
            });
            if (!appState.userId) {
                appState.userId = 'u_' + Math.random().toString(36).substring(2, 10);
            }
            if (!appState.referralCode) {
                appState.referralCode = 'NOMO-' + Math.random().toString(36).substring(2, 6).toUpperCase() + Math.floor(10 + Math.random() * 89);
            }
            if (!Array.isArray(appState.tiktokSubmissions)) appState.tiktokSubmissions = [];
            isAppStateLoaded = true;
            saveAppState();
        }

        function initDefaultState() {
            appState.characters = JSON.parse(JSON.stringify(DEFAULT_CHARACTERS));
            appState.activeCharId = appState.characters[0].id;
            appState.currentView = 'home';
            appState.deckIndex = 0;
        }

        function saveAppState() {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
                return true;
            } catch (e) {
                showToast('⚠️ Bộ nhớ trình duyệt đầy, hãy dùng link ảnh nhẹ hơn!', 'warning');
                return false;
            }
        }

        function getActiveChar() {
            return appState.characters.find(c => c.id === appState.activeCharId) || appState.characters[0];
        }

        // =========================================================================
        // 1B. ĐỒNG BỘ FIRESTORE (ai_memory & ai_keywords)
        // =========================================================================
        function setFirestoreStatusText(text, isError = false) {
            const el = document.getElementById('firestore-sync-status');
            if (!el) return;
            el.textContent = text;
            el.className = isError ? 'text-[11px] text-amber-300 truncate' : 'text-[11px] text-cyan-300 truncate';
        }

        function isCharacterOwner(char) {
            if (!char) return false;
            const activeUid = (typeof currentUser !== 'undefined' && currentUser?.uid) || appState.user?.uid || '';
            const isAdmin = Boolean(activeUid && sessionAdminUnlockedUid && sessionAdminUnlockedUid === activeUid);
            if (isAdmin) return true;
            if (!char.creatorId || char.creatorId === 'system_nomonchi') return false;
            return Boolean(activeUid && char.creatorId === activeUid);
        }

        async function syncCharacterBrainToFirestore(char, includeInitialStats = false) {
            ensureCharacterBrainDefaults(char);
            if (!window.NomonchiFirestore) return false;
            try {
                await window.NomonchiFirestore.saveMemoryBrain(char.id, {
                    isPublic: char.isPublic !== false,
                    isCustom: Boolean(char.isCustom ?? !DEFAULT_CHAR_IDS.has(char.id)),
                    publishedAt: char.publishedAt || char.imageUpdatedAt || new Date().toISOString(),
                    characterId: char.id,
                    characterName: char.name,
                    personaVersion: char.personaVersion || 1,
                    age: char.age,
                    category: char.category || (char.isBL ? 'boylove' : (char.isGL ? 'girllove' : 'boygirl')),
                    tags: char.tags,
                    shortBio: char.shortBio,
                    tagline: char.tagline,
                    vibe: char.vibe,
                    vibeLabel: char.vibeLabel,
                    isBL: Boolean(char.isBL),
                    isBG: Boolean(char.isBG),
                    isGL: Boolean(char.isGL),
                    avatar: char.avatar,
                    cover: char.cover,
                    wallpaper: (char.wallpaper && char.wallpaper !== char.cover) ? char.wallpaper : '',
                    wallpaperDim: typeof char.wallpaperDim === 'number' ? char.wallpaperDim : 78,
                    imageUpdatedAt: char.imageUpdatedAt || '',
                    greeting: char.greeting,
                    affection: char.affection,
                    pronouns: char.memoryBrain.pronouns,
                    tone: char.memoryBrain.tone,
                    personality: char.memoryBrain.personality,
                    roleplayLevel: char.memoryBrain.roleplayLevel || 'romantic',
                    dorayakiTier: char.dorayakiTier || 1,
                    ...(includeInitialStats ? {
                        chatCount: typeof char.chatCount === 'number' ? char.chatCount : 0,
                        followersCount: typeof char.followersCount === 'number' ? char.followersCount : 0,
                        likesCount: typeof char.likesCount === 'number' ? char.likesCount : 0,
                        otherUsersChatCount: typeof char.otherUsersChatCount === 'number' ? char.otherUsersChatCount : 0,
                    } : {}),
                    creatorName: char.creatorName || 'Nomonchi',
                    creatorId: char.creatorId || 'system_nomonchi',
                    actionPatterns: char.memoryBrain.actionPatterns || '',
                    relationship: char.memoryBrain.relationship || char.relationship || '',
                    setting: char.memoryBrain.setting || char.setting || '',
                    memories: (char.memoryBrain.memories || []).filter(m => !m?.fromChat)
                });
                setFirestoreStatusText(`Firestore: Đã đồng bộ (${getCurrentTime()})`);
                return true;
            } catch (err) {
                console.warn('syncCharacterBrainToFirestore failed:', err);
                const errMsg = err?.code || err?.message || 'offline/quyền';
                setFirestoreStatusText(`Firestore: Lỗi đồng bộ (${errMsg})`, true);
                return false;
            }
        }

        async function syncCharacterKeywordsToFirestore(char) {
            if (!window.NomonchiFirestore) return;
            try {
                const publicKeywords = (char.memories || []).filter(m => !m?.fromChat);
                await window.NomonchiFirestore.saveKeywordsBank(char.id, publicKeywords);
            } catch (err) {
                // Fallback if offline
            }
        }


        async function syncChatToFirestore(char) {
            if (!window.NomonchiFirestore || !char) return;
            const activeUid = currentUser?.uid || appState.user?.uid || '';
            if (!activeUid) {
                setFirestoreStatusText('Firestore: Lưu cục bộ (chưa đăng nhập)');
                return;
            }
            try {
                const ok = await window.NomonchiFirestore.saveChatHistory(char.id, char.messages || [], char.affection, char.lastDelta, activeUid);
                if (ok) {
                    setFirestoreStatusText(`Firestore: Đã đồng bộ (${getCurrentTime()})`);
                } else {
                    setFirestoreStatusText('Firestore: Lưu cục bộ (chưa đăng nhập)');
                }
            } catch (err) {
                setFirestoreStatusText('Firestore: Lưu tạm cục bộ (offline/quyền)', true);
            }
        }

        async function syncUserProfileToFirestore() {
            if (!window.NomonchiFirestore) return;
            const activeUid = currentUser?.uid || appState.user?.uid || '';
            if (!activeUid) return;
            try {
                await window.NomonchiFirestore.saveUserProfile({
                    name: appState.user.name,
                    avatar: appState.user.avatar,
                    bio: appState.user.bio || '',
                    isLoggedIn: Boolean(currentUser || appState.user.isLoggedIn),
                    starterBonusGranted: Boolean(appState.user.starterBonusGranted),
                    dorayakiCount: typeof appState.dorayakiCount === 'number' ? appState.dorayakiCount : 0,
                    lastDailyCheckin: appState.lastDailyCheckin || '',
                    checkinStreak: typeof appState.checkinStreak === 'number' ? appState.checkinStreak : 0,
                    userId: appState.userId || activeUid,
                    referralCode: appState.referralCode || '',
                    lastReadAnnouncementAt: appState.lastReadAnnouncementAt || '',
                    usedReferralCode: appState.usedReferralCode || '',
                    likedCharIds: Array.isArray(appState.likedCharIds) ? appState.likedCharIds : [],
                    followedCharIds: Array.isArray(appState.followedCharIds) ? appState.followedCharIds : [],
                    appSettings: appState.appSettings || { glassBlur: 24, fontSize: 14, perfMode: 'auto' },
                    activeCharId: appState.activeCharId || ''
                }, activeUid);
            } catch (err) {
                console.warn('syncUserProfileToFirestore failed:', err);
            }
        }

        let isSyncingFirestore = false;
        let lastFirestoreSyncAt = 0;
        function scheduleAutoFirestoreSync(minGapMs = 6000) {
            if (!window.NomonchiFirestore || isSyncingFirestore) return;
            if (Date.now() - lastFirestoreSyncAt < minGapMs) return;
            syncAllWithFirestore(false);
        }
        window.addEventListener('focus', () => scheduleAutoFirestoreSync(5000));
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') scheduleAutoFirestoreSync(5000);
        });

        async function syncAllWithFirestore(manualTrigger = false) {
            if (isSyncingFirestore && !manualTrigger) return;
            isSyncingFirestore = true;
            const icon = document.getElementById('sync-icon');
            const searchIcon = document.getElementById('search-sync-icon');
            if (icon) icon.classList.add('fa-spin');
            if (searchIcon) searchIcon.classList.add('fa-spin');

            if (!window.NomonchiFirestore) {
                setFirestoreStatusText('Firestore: Chưa sẵn sàng, dùng cache cục bộ', true);
                if (icon) icon.classList.remove('fa-spin');
                if (searchIcon) searchIcon.classList.remove('fa-spin');
                isSyncingFirestore = false;
                return;
            }

            try {
                let remoteBrainsLoaded = true;
                let remoteKeywordsLoaded = true;
                let remoteChatsLoaded = true;
                let failedReads = 0;
                const activeUidForRead = currentUser?.uid || appState.user?.uid || '';
                const [remoteBrains, remoteKeywords, remoteChats, remoteUser, remoteAnnsTop] = await Promise.all([
                    window.NomonchiFirestore.loadAllMemoryBrains().catch((e) => { remoteBrainsLoaded = false; failedReads++; console.warn('loadAllMemoryBrains failed:', e); return {}; }),
                    window.NomonchiFirestore.loadAllKeywordsBanks().catch((e) => { remoteKeywordsLoaded = false; failedReads++; console.warn('loadAllKeywordsBanks failed:', e); return {}; }),
                    activeUidForRead
                        ? window.NomonchiFirestore.loadAllChatHistories(activeUidForRead).catch((e) => { remoteChatsLoaded = false; failedReads++; console.warn('loadAllChatHistories failed:', e); return {}; })
                        : Promise.resolve({}),
                    activeUidForRead
                        ? window.NomonchiFirestore.loadUserProfile(activeUidForRead).catch((e) => { failedReads++; console.warn('loadUserProfile failed:', e); return null; })
                        : Promise.resolve(null),
                    window.NomonchiFirestore.loadSystemAnnouncements().catch((e) => { failedReads++; console.warn('loadSystemAnnouncements failed:', e); return []; })
                ]);

                if (remoteUser) {
                    if (remoteUser.name) appState.user.name = remoteUser.name;
                    if (remoteUser.avatar) appState.user.avatar = remoteUser.avatar;
                    if (typeof remoteUser.bio === 'string') appState.user.bio = remoteUser.bio;
                    if (typeof remoteUser.isLoggedIn === 'boolean' && currentUser) appState.user.isLoggedIn = remoteUser.isLoggedIn;
                    if (typeof remoteUser.starterBonusGranted === 'boolean') appState.user.starterBonusGranted = remoteUser.starterBonusGranted;
                    if (typeof remoteUser.dorayakiCount === 'number') appState.dorayakiCount = remoteUser.dorayakiCount;
                    if (remoteUser.lastDailyCheckin) appState.lastDailyCheckin = remoteUser.lastDailyCheckin;
                    if (typeof remoteUser.checkinStreak === 'number') appState.checkinStreak = remoteUser.checkinStreak;
                    if (remoteUser.userId) appState.userId = remoteUser.userId;
                    if (remoteUser.referralCode) appState.referralCode = remoteUser.referralCode;
                    if (remoteUser.lastReadAnnouncementAt) appState.lastReadAnnouncementAt = remoteUser.lastReadAnnouncementAt;
                    if (remoteUser.usedReferralCode) appState.usedReferralCode = remoteUser.usedReferralCode;
                    if (Array.isArray(remoteUser.likedCharIds)) appState.likedCharIds = remoteUser.likedCharIds;
                    if (Array.isArray(remoteUser.followedCharIds)) appState.followedCharIds = remoteUser.followedCharIds;
                    if (remoteUser.appSettings) {
                        appState.appSettings = { ...appState.appSettings, ...remoteUser.appSettings };
                        applyAppSettings();
                    }
                    updateDorayakiBadges();
                }
                if (appState.referralCode) {
                    await window.NomonchiFirestore.registerReferralCode(appState.referralCode, appState.user.name).catch(() => {});
                    const refBonus = await window.NomonchiFirestore.claimReferralPendingBonus(appState.referralCode).catch(() => 0);
                    if (refBonus > 0) {
                        appState.dorayakiCount = (appState.dorayakiCount || 0) + refBonus;
                        updateDorayakiBadges();
                        await syncUserProfileToFirestore();
                    }
                }
                if (appState.userId) {
                    const ttBonus = await window.NomonchiFirestore.claimApprovedTiktokRewards(appState.userId).catch(() => 0);
                    if (ttBonus > 0) {
                        appState.dorayakiCount = (appState.dorayakiCount || 0) + ttBonus;
                        updateDorayakiBadges();
                        await syncUserProfileToFirestore();
                    }
                }
                const remoteSubs = appState.userId
                    ? await window.NomonchiFirestore.loadUserTiktokSubmissions(appState.userId).catch(() => [])
                    : [];
                if (remoteSubs.length > 0) {
                    appState.tiktokSubmissions = remoteSubs;
                }
                if (Array.isArray(remoteAnnsTop) && remoteAnnsTop.length > 0) {
                    const annMap = new Map();
                    remoteAnnsTop.forEach(a => { if (a && a.id) annMap.set(a.id, a); });
                    (appState.systemAnnouncements || []).forEach(l => { if (l && l.id && !annMap.has(l.id)) annMap.set(l.id, l); });
                    appState.systemAnnouncements = Array.from(annMap.values()).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
                    if (typeof renderNotificationsList === 'function') renderNotificationsList();
                }
                const activeUidSync = currentUser?.uid || appState.user?.uid;
                if (activeUidSync) {
                    const personalNotifs = await window.NomonchiFirestore.loadUserNotifications(activeUidSync).catch(() => []);
                    if (personalNotifs.length > 0) appState.notifications = personalNotifs;
                }
                updateBellUnreadDot();

                const localMap = new Map(appState.characters.map(c => [c.id, c]));

                // Tải toàn bộ nhân vật công khai (hoặc nhân vật riêng do chính user tạo) từ Firestore
                Object.entries(remoteBrains).forEach(([id, remoteB]) => {
                    const isAllowedForUser = remoteB && remoteB.characterName && (remoteB.isPublic !== false || (activeUidSync && remoteB.creatorId === activeUidSync));
                    if (!localMap.has(id) && isAllowedForUser) {
                        const restoredChar = {
                            id: id,
                            isPublic: remoteB.isPublic !== false,
                            isCustom: typeof remoteB.isCustom === 'boolean' ? remoteB.isCustom : !DEFAULT_CHAR_IDS.has(id),
                            publishedAt: remoteB.publishedAt || remoteB.updatedAt || '',
                            creatorName: remoteB.creatorName || 'Thành viên Nomonchi',
                            creatorId: remoteB.creatorId || '',
                            chatCount: typeof remoteB.chatCount === 'number' ? remoteB.chatCount : 0,
                            followersCount: typeof remoteB.followersCount === 'number' ? remoteB.followersCount : 0,
                            likesCount: typeof remoteB.likesCount === 'number' ? remoteB.likesCount : 0,
                            otherUsersChatCount: typeof remoteB.otherUsersChatCount === 'number' ? remoteB.otherUsersChatCount : 0,
                            isFollowed: false,
                            name: remoteB.characterName,
                            age: typeof remoteB.age === 'number' ? remoteB.age : 23,
                            category: remoteB.category || (remoteB.isBL ? 'boylove' : (remoteB.isGL ? 'girllove' : 'boygirl')),
                            tagline: remoteB.tagline || 'Nhân vật đồng hành Nomonchi',
                            shortBio: remoteB.shortBio || remoteB.tagline || '',
                            tags: Array.isArray(remoteB.tags) ? remoteB.tags : ['Trò chuyện'],
                            isBL: Boolean(remoteB.isBL),
                            isBG: typeof remoteB.isBG === 'boolean' ? remoteB.isBG : (!remoteB.isBL && !remoteB.isGL),
                            isGL: Boolean(remoteB.isGL),
                            vibe: remoteB.vibe || 'sweet',
                            vibeLabel: remoteB.vibeLabel || 'Tùy chỉnh',
                            imageUpdatedAt: remoteB.imageUpdatedAt || '',
                            avatar: remoteB.avatar || 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=85',
                            cover: remoteB.cover || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80',
                            wallpaper: remoteB.wallpaper || remoteB.cover || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
                            wallpaperDim: typeof remoteB.wallpaperDim === 'number' ? remoteB.wallpaperDim : 78,
                            affection: typeof remoteB.affection === 'number' ? remoteB.affection : 0,
                            lastDelta: null,
                            personality: remoteB.personality || '',
                            relationship: remoteB.relationship || '',
                            setting: remoteB.setting || '',
                            greeting: remoteB.greeting || '<mỉm cười nhẹ> Chào bạn.',
                            memoryBrain: {
                                pronouns: remoteB.pronouns || 'tớ - cậu',
                                tone: remoteB.tone || '',
                                personality: remoteB.personality || '',
                                relationship: remoteB.relationship || '',
                                setting: remoteB.setting || '',
                                actionPatterns: remoteB.actionPatterns || '',
                                roleplayLevel: remoteB.roleplayLevel || 'romantic',
                                memories: Array.isArray(remoteB.memories) ? remoteB.memories : []
                            },
                            memories: [],
                            messages: [{
                                id: 'msg_init_' + id,
                                sender: 'ai',
                                text: remoteB.greeting || '<mỉm cười nhẹ> Chào bạn.',
                                timestamp: getCurrentTime()
                            }]
                        };
                        appState.characters.unshift(restoredChar);
                    }
                });

                for (const char of appState.characters) {
                    ensureCharacterBrainDefaults(char);

                    const remoteB = remoteBrains[char.id];
                    if (remoteB && !(char.id === 'bl_hoangdinh' && (!remoteB.personaVersion || remoteB.personaVersion < 2))) {
                        if (remoteB.characterName) char.name = remoteB.characterName;
                        if (typeof remoteB.age === 'number') char.age = remoteB.age;
                        if (remoteB.category) char.category = remoteB.category;
                        const likedSet = new Set(Array.isArray(appState.likedCharIds) ? appState.likedCharIds : []);
                        const followedSet = new Set(Array.isArray(appState.followedCharIds) ? appState.followedCharIds : []);
                        char.liked = likedSet.has(char.id);
                        char.isFollowed = followedSet.has(char.id);
                        if (Array.isArray(remoteB.tags) && remoteB.tags.length > 0) char.tags = remoteB.tags;
                        if (remoteB.shortBio) char.shortBio = remoteB.shortBio;
                        // Ưu tiên ảnh mới nhất giữa local và Firestore để không bao giờ bị ghi đè ngược về ảnh cũ
                        const localImgTs = char.imageUpdatedAt ? Date.parse(char.imageUpdatedAt) : 0;
                        const remoteImgTs = remoteB.imageUpdatedAt ? Date.parse(remoteB.imageUpdatedAt) : 0;
                        if (remoteImgTs >= localImgTs) {
                            if (remoteB.avatar) char.avatar = remoteB.avatar;
                            if (remoteB.cover) char.cover = remoteB.cover;
                            if (remoteB.wallpaper) char.wallpaper = remoteB.wallpaper;
                            if (typeof remoteB.wallpaperDim === 'number') char.wallpaperDim = remoteB.wallpaperDim;
                            if (remoteB.imageUpdatedAt) char.imageUpdatedAt = remoteB.imageUpdatedAt;
                        }
                        if (remoteB.pronouns) char.memoryBrain.pronouns = remoteB.pronouns;
                        if (remoteB.tone) char.memoryBrain.tone = remoteB.tone;
                        if (remoteB.roleplayLevel) char.memoryBrain.roleplayLevel = remoteB.roleplayLevel;
                        if (typeof remoteB.dorayakiTier === 'number') char.dorayakiTier = remoteB.dorayakiTier;
                        if (typeof remoteB.chatCount === 'number') char.chatCount = Math.max(0, remoteB.chatCount);
                        if (typeof remoteB.followersCount === 'number') char.followersCount = Math.max(0, remoteB.followersCount);
                        if (typeof remoteB.likesCount === 'number') char.likesCount = Math.max(0, remoteB.likesCount);
                        if (typeof remoteB.otherUsersChatCount === 'number') char.otherUsersChatCount = Math.max(0, remoteB.otherUsersChatCount);
                        if (typeof remoteB.isPublic === 'boolean') char.isPublic = remoteB.isPublic;
                        if (remoteB.creatorName) char.creatorName = remoteB.creatorName;
                        if (remoteB.creatorId) char.creatorId = remoteB.creatorId;
                        if (typeof remoteB.actionPatterns === 'string') char.memoryBrain.actionPatterns = remoteB.actionPatterns;
                        if (typeof remoteB.relationship === 'string') {
                            char.memoryBrain.relationship = remoteB.relationship;
                            char.relationship = remoteB.relationship;
                        }
                        if (typeof remoteB.setting === 'string') {
                            char.memoryBrain.setting = remoteB.setting;
                            char.setting = remoteB.setting;
                        }
                        if (remoteB.personality) {
                            char.memoryBrain.personality = remoteB.personality;
                            char.personality = remoteB.personality;
                        }
                        if (Array.isArray(remoteB.memories)) {
                            const existingIds = new Set(char.memoryBrain.memories.map(m => m.id));
                            remoteB.memories.forEach(rm => {
                                if (!existingIds.has(rm.id)) {
                                    char.memoryBrain.memories.push(rm);
                                }
                            });
                        }
                    } else if (remoteBrainsLoaded) {
                        await syncCharacterBrainToFirestore(char, true);
                    }

                    const remoteK = remoteKeywords[char.id];
                    if (remoteK && Array.isArray(remoteK.keywords)) {
                        const existingKwIds = new Set(char.memories.map(k => k.id));
                        remoteK.keywords.forEach(rk => {
                            if (!existingKwIds.has(rk.id)) {
                                char.memories.push(rk);
                            }
                        });
                    } else if (remoteKeywordsLoaded && (char.memories || []).some(k => !k?.fromChat)) {
                        await syncCharacterKeywordsToFirestore(char);
                    }

                    const remoteC = remoteChats[char.id];
                    if (remoteC && Array.isArray(remoteC.messages) && remoteC.messages.length > 0) {
                        if (!char.messages || remoteC.messages.length >= char.messages.length) {
                            char.messages = remoteC.messages;
                        }
                        const defChar = DEFAULT_CHARACTERS.find(d => d.id === char.id);
                        if (defChar && Array.isArray(char.messages) && char.messages.length === 1 && char.messages[0]?.sender === 'ai') {
                            const m0 = String(char.messages[0].text || '');
                            if (/lần đầu|chưa quen|chưa từng nói chuyện|kết nối lần đầu|chưa biết nhiều|bạn là ai vậy/i.test(m0)) {
                                char.greeting = defChar.greeting;
                                char.messages[0].text = defChar.greeting;
                            }
                        }
                        if (typeof remoteC.affection === 'number') char.affection = remoteC.affection;
                        if (remoteC.lastDelta !== undefined) char.lastDelta = remoteC.lastDelta;
                    } else if (remoteChatsLoaded && activeUidForRead && char.messages && char.messages.length > 1) {
                        await syncChatToFirestore(char);
                    }
                }
                updateChatsNavBadge();

                saveAppState();
                renderHomeCharacters();
                renderSearchTab();
                renderSidebarCharacters();
                renderProfileTab();
                if (appState.currentView === 'chat') updateHeaderUI();
                const brainTabEl = document.getElementById('settings-tab-brain');
                if (brainTabEl && !brainTabEl.classList.contains('hidden')) {
                    renderBrainEditor();
                }

                lastFirestoreSyncAt = Date.now();
                if (failedReads === 0) {
                    setFirestoreStatusText(`Firestore: Đã đồng bộ (${getCurrentTime()})`);
                    if (manualTrigger) {
                        showToast(`☁️ Đã đồng bộ (${appState.characters.length} nhân vật)!`, 'memory');
                    }
                } else {
                    setFirestoreStatusText(`Firestore: Đồng bộ một phần (${failedReads} lỗi)`, true);
                    if (manualTrigger) {
                        showToast(`⚠️ Đồng bộ không đầy đủ (${failedReads} lỗi quyền/mạng), đang dùng cache cục bộ.`, 'warning');
                    }
                }
            } catch (err) {
                setFirestoreStatusText('Firestore: Dùng cache cục bộ (kiểm tra Rules)', true);
                if (manualTrigger) {
                    showToast('⚠️ Không thể kết nối Firestore, đang dùng cache cục bộ.', 'warning');
                }
            } finally {
                isSyncingFirestore = false;
                if (icon) icon.classList.remove('fa-spin');
                if (searchIcon) searchIcon.classList.remove('fa-spin');
            }
        }

        window.onFirestoreBridgeReady = function() {
            if (isAppStateLoaded) {
                syncAllWithFirestore(false);
            }
        };

        // =========================================================================
        // 2. HỆ THỐNG CẢM XÚC & VÒNG TRÒN / THANH ĐỘ THIỆN CẢM (AFFECTION ENGINE)
        // =========================================================================
        function getAffectionTheme(affection) {
            const val = Math.max(-100, Math.min(200, typeof affection === 'number' ? affection : 0));
            if (val >= 200) {
                return { stroke: '#f59e0b', gradient: 'from-amber-400 via-pink-500 to-purple-500', badgeBg: 'bg-amber-500/20 text-amber-200 border-amber-400/50', label: 'Đồng điệu tuyệt đối' };
            } else if (val >= 160) {
                return { stroke: '#ff4d8d', gradient: 'from-pink-500 via-rose-500 to-amber-400', badgeBg: 'bg-pink-500/20 text-pink-200 border-pink-500/45', label: 'Tri kỷ' };
            } else if (val >= 90) {
                return { stroke: '#c084fc', gradient: 'from-purple-500 via-fuchsia-500 to-pink-400', badgeBg: 'bg-purple-500/20 text-purple-200 border-purple-500/40', label: 'Cấp 2 – Cấp 3 • Thân thiết' };
            } else if (val >= 40) {
                return { stroke: '#38bdf8', gradient: 'from-cyan-400 via-sky-500 to-indigo-400', badgeBg: 'bg-sky-500/20 text-sky-200 border-sky-400/40', label: 'Cấp 1 – Cấp 2 • Bắt đầu thân thiết' };
            } else if (val >= 0) {
                return { stroke: '#94a3b8', gradient: 'from-slate-500 via-gray-400 to-slate-300', badgeBg: 'bg-slate-500/20 text-slate-200 border-slate-400/35', label: 'Không quen biết' };
            } else {
                return { stroke: '#f43f5e', gradient: 'from-red-700 via-rose-600 to-orange-500', badgeBg: 'bg-rose-600/25 text-rose-200 border-rose-500/50', label: 'Khó chịu / Đề phòng' };
            }
        }

        function evaluateEmotionDelta(userText, character) {
            const lower = (userText || '').toLowerCase();
            if (/^(uk|ukm|ok|oke|okay|ừ|ừm|uh|uhm|ờ|à|vâng|dạ|kk|haha|hehe)[.!?~]*$/i.test(lower.trim())) {
                return { delta: 0, reason: 'Nhịp trò chuyện bình lặng' };
            }

            let delta = 2;
            let reason = 'Tương tác tích cực';

            const positiveStrong = /(yêu|thương nhất|mê nhất|cưng nhất|hôn|ôm chặt|chỉ có mình|mãi bên|tuyệt vời nhất|xin lỗi thật lòng)/i;
            const positiveSoft = /(thích|nhớ|dễ thương|đáng yêu|cảm ơn|xin lỗi|ngoan|dỗ|cưng|yên tâm|thương|vui|ấm áp|quan tâm)/i;
            const attackOrRude = /(đấm|đá|tát|đánh|đạp|xô|đẩy|cút|biến đi|đồ ngu|óc chó|vô duyên|mất dạy|chửi|xúc phạm|ghét lắm|đồ tồi|khốn nạn)/i;
            const negativeStrong = /(ghét|chán ngấy|phiền|tệ|bỏ đi|chia tay|xa nhau|đừng nhắn|thất vọng|giận lắm|kệ|im đi)/i;
            const negativeSoft = /(buồn|mệt|chán|khóc|cáu|bực|dỗi|lạnh nhạt|bận rồi|đi đây|người khác|crush|người cũ|anh ấy|cô ấy|hắn)/i;

            if (positiveStrong.test(lower)) {
                delta = 6; reason = 'Tình cảm dâng trào';
            } else if (positiveSoft.test(lower)) {
                delta = 3; reason = 'Lời lẽ ấm áp, quan tâm';
            }

            if (attackOrRude.test(lower)) {
                delta = -12; reason = 'Thô lỗ / Gây hấn';
            } else if (negativeStrong.test(lower)) {
                delta = -6; reason = 'Cảm xúc tiêu cực mạnh';
            } else if (negativeSoft.test(lower)) {
                if (character.vibe === 'jealous' && /(người khác|crush|người cũ|anh ấy|cô ấy|hắn)/i.test(lower)) {
                    delta = -5; reason = 'Chạm vào cơn ghen chiếm hữu';
                } else if (character.vibe === 'twisted' && /(chán|mệt|bận rồi|đi đây|không sao)/i.test(lower)) {
                    delta = -4; reason = 'Khiến tâm lý suy diễn';
                } else {
                    delta = -3; reason = 'Tâm trạng chùng xuống / xa cách';
                }
            }

            return { delta, reason };
        }

        function createAffectionRingHTML(avatarUrl, affection, sizePx = 56, strokeWidth = 3.2, extraImgClass = '') {
            const val = Math.max(-100, Math.min(200, typeof affection === 'number' ? affection : 0));
            const theme = getAffectionTheme(val);
            const radius = (sizePx - strokeWidth * 2) / 2;
            const circumference = 2 * Math.PI * radius;
            const ratio = val >= 0 ? (val / 200) : (Math.abs(val) / 100);
            const offset = circumference - Math.min(1, ratio) * circumference;
            const imgSize = Math.max(24, sizePx - strokeWidth * 4 - 4);
            const fallbackUrl = `https://placehold.co/${sizePx}x${sizePx}/1f2937/f472b6?text=NV`;

            return `
                <div class="relative inline-flex items-center justify-center shrink-0 affection-glow" style="width:${sizePx}px;height:${sizePx}px;">
                    <svg class="w-full h-full" viewBox="0 0 ${sizePx} ${sizePx}">
                        <circle cx="${sizePx / 2}" cy="${sizePx / 2}" r="${radius}" fill="rgba(20, 22, 31, 0.85)" stroke="rgba(255, 255, 255, 0.12)" stroke-width="${strokeWidth}" />
                        <circle class="affection-ring-circle" cx="${sizePx / 2}" cy="${sizePx / 2}" r="${radius}" fill="transparent" stroke="${theme.stroke}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-dasharray="${circumference.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" />
                    </svg>
                    <img src="${escapeHtmlSafe(sanitizeSafeUrl(avatarUrl, true) || fallbackUrl)}" onerror="this.onerror=null;this.src='${fallbackUrl}'" alt="Avatar" style="width:${imgSize}px;height:${imgSize}px;" class="absolute rounded-full object-cover ${escapeHtmlSafe(extraImgClass)}" />
                </div>
            `;
        }

        function createAffectionBarHTML(affection, compact = false) {
            const val = Math.max(-100, Math.min(200, typeof affection === 'number' ? affection : 0));
            const theme = getAffectionTheme(val);
            const heightClass = compact ? 'h-1.5' : 'h-2.5';
            const widthPct = val >= 0 ? Math.min(100, (val / 200) * 100) : Math.min(100, Math.abs(val));

            return `
                <div class="w-full">
                    ${!compact ? `
                    <div class="flex items-center justify-between text-[11px] mb-1">
                        <span class="text-gray-300 font-medium flex items-center gap-1">
                            <i class="fa-solid fa-heart text-pink-400 text-[10px]"></i> ${theme.label}
                        </span>
                        <span class="font-bold ${val < 0 ? 'text-rose-400' : 'text-pink-300'}">${val}%</span>
                    </div>` : ''}
                    <div class="w-full ${heightClass} rounded-full bg-white/10 overflow-hidden p-[1px]">
                        <div class="affection-bar-fill h-full rounded-full bg-gradient-to-r ${theme.gradient}" style="width:${widthPct.toFixed(1)}%;"></div>
                    </div>
                </div>
            `;
        }

        function adjustAffection(delta) {
            const char = getActiveChar();
            const prev = typeof char.affection === 'number' ? char.affection : 0;
            const next = Math.max(-100, Math.min(200, prev + delta));
            const actualDelta = next - prev;
            char.affection = next;
            char.lastDelta = actualDelta;
            saveAppState();
            syncChatToFirestore(char);

            updateHeaderUI();
            renderSidebarCharacters();
            if (appState.currentView === 'home') renderHomeCharacters();

            const profileModal = document.getElementById('profile-modal');
            if (!profileModal.classList.contains('hidden')) {
                openCharProfileModal();
            }

            const sign = actualDelta >= 0 ? `+${actualDelta}%` : `${actualDelta}%`;
            showToast(`Độ thiện cảm của ${char.name}: ${next}% (${sign})`, 'affection');
        }

        // =========================================================================
        // 3. TRANG CHỦ KIỂU APP TÌNH YÊU / KẾT ĐÔI, LIQUID GLASS NAV & VUỐT THẺ MƯỢT
        // =========================================================================
        function clearHomeSearch() {
            const input = document.getElementById('home-search-input');
            if (input) input.value = '';
            renderSearchTab();
        }

        function quickSearchTag(tag) {
            const input = document.getElementById('home-search-input');
            if (input) {
                input.value = tag;
                renderSearchTab();
            }
        }

        function switchHomeTab(tabName = 'home') {
            appState.activeHomeTab = tabName;
            const panels = ['home', 'search', 'chats', 'profile'];
            panels.forEach(p => {
                const el = document.getElementById('tab-panel-' + p);
                if (!el) return;
                if (p === tabName) {
                    el.classList.remove('hidden');
                    el.classList.add('flex');
                } else {
                    el.classList.add('hidden');
                    el.classList.remove('flex');
                }
            });

            document.querySelectorAll('#liquid-bottom-nav [data-nav]').forEach(btn => {
                if (btn.dataset.nav === tabName) {
                    btn.className = 'nav-pill-btn relative rounded-[20px] flex flex-col items-center justify-center gap-0.5 transition-all duration-200 bg-gradient-to-r from-pink-500/35 to-purple-500/35 border border-pink-400/45 text-white shadow-lg shadow-pink-500/20';
                } else {
                    btn.className = 'nav-pill-btn relative rounded-[20px] flex flex-col items-center justify-center gap-0.5 transition-all duration-200 text-gray-300/85 hover:text-white hover:bg-white/10 border border-transparent';
                }
            });

            if (tabName === 'home') renderHomeCharacters();
            if (tabName === 'search') renderSearchTab();
            if ((tabName === 'search' || tabName === 'home') && window.NomonchiFirestore && (Date.now() - lastFirestoreSyncAt > 12000)) {
                syncAllWithFirestore(false);
            }
            if (tabName === 'chats') renderChatsTab();
            if (tabName === 'profile') renderProfileTab();
        }

        function switchToHomeView(targetTab = null) {
            appState.currentView = 'home';
            document.getElementById('chat-view').classList.add('hidden');
            document.getElementById('chat-view').classList.remove('flex');
            
            document.getElementById('home-view').classList.remove('hidden');
            const bottomNav = document.getElementById('liquid-bottom-nav');
            if (bottomNav) bottomNav.classList.remove('hidden');
            
            document.getElementById('sidebar').classList.add('-translate-x-full');
            document.getElementById('sidebar-overlay').classList.add('hidden');

            switchHomeTab(targetTab || appState.activeHomeTab || 'home');
            updateChatsNavBadge();
        }

        const sessionChattedIds = new Set();

        function openChatWithCharacter(charId) {
            if (!isUserAuthenticated()) {
                openAuthModal();
                return;
            }
            appState.activeCharId = charId;
            appState.currentView = 'chat';
            const targetChar = appState.characters.find(c => c.id === charId);
            if (targetChar && !targetChar.chatUserId) {
                targetChar.chatUserId = currentUser?.uid || appState.user?.uid || '';
            }
            const activeUid = currentUser?.uid || appState.user?.uid || '';
            if (targetChar && !sessionChattedIds.has(charId)) {
                sessionChattedIds.add(charId);
                const isOtherUser = Boolean(targetChar.creatorId && targetChar.creatorId !== activeUid && targetChar.creatorId !== 'system_nomonchi');
                targetChar.chatCount = (typeof targetChar.chatCount === 'number' ? targetChar.chatCount : 0) + 1;
                if (isOtherUser) {
                    targetChar.otherUsersChatCount = (typeof targetChar.otherUsersChatCount === 'number' ? targetChar.otherUsersChatCount : 0) + 1;
                }
                if (window.NomonchiFirestore) {
                    window.NomonchiFirestore.incrementCharacterStats(targetChar.id, {
                        chatCount: 1,
                        otherUsersChatCount: isOtherUser ? 1 : 0
                    }).catch(() => {});
                }
            }
            saveAppState();

            document.getElementById('home-view').classList.add('hidden');
            const bottomNav = document.getElementById('liquid-bottom-nav');
            if (bottomNav) bottomNav.classList.add('hidden');

            const chatView = document.getElementById('chat-view');
            chatView.classList.remove('hidden');
            chatView.classList.add('flex');

            updateHeaderUI();
            renderSidebarCharacters();
            renderMessages();
        }

        function updateChatsNavBadge() {
            const badge = document.getElementById('nav-chats-badge');
            if (!badge) return;
            const chatted = appState.characters.some(c => c.messages && c.messages.length > 1);
            if (chatted) badge.classList.remove('hidden');
            else badge.classList.add('hidden');
        }

        function renderSearchTab() {
            const container = document.getElementById('tab-search-results');
            if (!container) return;
            const q = (document.getElementById('home-search-input')?.value || '').trim().toLowerCase();

            const prefGender = appState.user?.preferredCharGender || 'Tất cả';
            let matches = appState.characters.filter(char => {
                ensureCharacterBrainDefaults(char);
                if (!q) return true;
                const tagsText = (char.tags || []).join(' ').toLowerCase();
                return char.name.toLowerCase().includes(q) ||
                    (char.shortBio || '').toLowerCase().includes(q) ||
                    (char.tagline || '').toLowerCase().includes(q) ||
                    (char.personality || '').toLowerCase().includes(q) ||
                    (char.relationship || '').toLowerCase().includes(q) ||
                    (char.setting || '').toLowerCase().includes(q) ||
                    (char.creatorName || '').toLowerCase().includes(q) ||
                    tagsText.includes(q) ||
                    (char.vibeLabel || '').toLowerCase().includes(q);
            });

            if (prefGender === 'Nam' || prefGender === 'Nữ') {
                matches = [...matches].sort((a, b) => (a.gender === prefGender ? -1 : 1) - (b.gender === prefGender ? -1 : 1));
            }
            container.innerHTML = '';
            if (matches.length === 0) {
                container.innerHTML = `<div class="col-span-full text-center py-10 glass rounded-2xl border border-white/10 text-xs text-gray-400">Không tìm thấy nhân vật phù hợp với "${escapeHtmlSafe(q)}".</div>`;
                return;
            }

            matches.forEach(char => {
                const card = document.createElement('div');
                card.onclick = () => openChatWithCharacter(char.id);
                card.className = 'glass rounded-2xl p-3 border border-white/10 hover:border-pink-500/45 transition cursor-pointer flex items-center gap-3 active:scale-[0.99]';
                const safeAvatar = escapeHtmlSafe(sanitizeSafeUrl(char.avatar, true) || 'https://placehold.co/150x150/1f2937/f472b6?text=AI');
                const tagsMini = (char.tags || []).slice(0, 3).map(t => `<span class="px-2 py-0.5 rounded-full bg-white/10 text-[10px] text-gray-200">${escapeHtmlSafe(t)}</span>`).join('');
                card.innerHTML = `
                    <img src="${safeAvatar}" onerror="this.onerror=null;this.src='https://placehold.co/150x150/1f2937/f472b6?text=AI'" class="w-16 h-16 rounded-2xl object-cover shrink-0 border border-pink-500/35">
                    <div class="min-w-0 flex-1 space-y-1">
                        <div class="flex items-center justify-between gap-1">
                            <h4 class="font-display font-bold text-sm text-white truncate">${escapeHtml(char.name)}</h4>
                            <span class="text-[10px] font-bold text-pink-300 shrink-0"><i class="fa-solid fa-heart text-pink-500 mr-0.5"></i>${(typeof char.affection === 'number' ? char.affection : 0)}%</span>
                        </div>
                        <p class="text-[11px] text-gray-300 line-clamp-1">${escapeHtmlSafe(char.shortBio || char.tagline)}</p>
                        <div class="flex flex-wrap gap-1">${tagsMini}</div>
                    </div>
                `;
                container.appendChild(card);
            });
        }

        function renderChatsTab() {
            const listEl = document.getElementById('tab-chats-list');
            const countEl = document.getElementById('tab-chats-count');
            if (!listEl) return;

            const chatted = appState.characters.filter(c => c.messages && c.messages.length > 1);
            countEl.textContent = `${chatted.length} nhân vật`;
            listEl.innerHTML = '';

            if (chatted.length === 0) {
                listEl.innerHTML = `
                    <div class="text-center py-12 glass rounded-3xl border border-white/10 p-6 space-y-3">
                        <i class="fa-regular fa-comment-dots text-3xl text-pink-400/60"></i>
                        <p class="text-sm font-semibold text-white">Bạn chưa trò chuyện với nhân vật nào</p>
                        <p class="text-xs text-gray-400">Hãy quay lại Trang chủ để vuốt chọn người yêu AI phù hợp nhé!</p>
                        <button type="button" onclick="switchHomeTab('home')" class="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-semibold">Khám phá ngay</button>
                    </div>
                `;
                return;
            }

            chatted.forEach(char => {
                const lastMsgObj = char.messages[char.messages.length - 1];
                const lastText = (lastMsgObj?.text || '').replace(/\*[^*]+\*/g, '').trim() || char.tagline;
                const row = document.createElement('div');
                row.onclick = () => openChatWithCharacter(char.id);
                row.className = 'glass rounded-2xl p-3.5 border border-white/10 hover:border-pink-500/45 transition cursor-pointer flex items-center gap-3 active:scale-[0.99]';
                row.innerHTML = `
                    ${createAffectionRingHTML(char.avatar, (typeof char.affection === 'number' ? char.affection : 0), 54, 3)}
                    <div class="min-w-0 flex-1 space-y-1">
                        <div class="flex items-center justify-between gap-2">
                            <h4 class="font-display font-bold text-sm text-white truncate">${escapeHtml(char.name)}</h4>
                            <span class="text-[10px] text-gray-400 shrink-0">${escapeHtmlSafe(lastMsgObj?.timestamp || '')}</span>
                        </div>
                        <p class="text-xs text-gray-300 truncate">${escapeHtmlSafe(lastText)}</p>
                        <div class="flex items-center gap-2 text-[10px] text-pink-300">
                            <span><i class="fa-solid fa-heart mr-0.5"></i> ${(typeof char.affection === 'number' ? char.affection : 0)}%</span>
                            <span class="text-cyan-300">${escapeHtmlSafe(char.memoryBrain?.pronouns || 'tớ - cậu')}</span>
                        </div>
                    </div>
                    <i class="fa-solid fa-chevron-right text-gray-500 text-xs shrink-0"></i>
                `;
                listEl.appendChild(row);
            });
        }

        const DEFAULT_CHAR_IDS = new Set(['bl_khietminh', 'bl_hoangdinh', 'bl_minhkhoi', 'char_haonhien', 'char_rin', 'char_photham', 'char_linhdan', 'bg_baochau', 'bg_minhquan', 'bg_havy', 'gl_tueanh']);

        function toggleLikeCharacter(charId) {
            const char = appState.characters.find(c => c.id === charId);
            if (!char) return;
            if (!Array.isArray(appState.likedCharIds)) appState.likedCharIds = [];
            char.liked = !char.liked;
            const delta = char.liked ? 1 : -1;
            char.likesCount = Math.max(0, (char.likesCount || 0) + delta);
            if (char.liked) {
                if (!appState.likedCharIds.includes(char.id)) appState.likedCharIds.push(char.id);
            } else {
                appState.likedCharIds = appState.likedCharIds.filter(id => id !== char.id);
            }
            const activeUid = currentUser?.uid || appState.user?.uid || '';
            if (char.liked && char.creatorId && char.creatorId !== activeUid && char.creatorId !== 'system_nomonchi' && window.NomonchiFirestore) {
                window.NomonchiFirestore.sendUserNotification(char.creatorId, {
                    id: 'notif_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                    type: 'like',
                    title: 'Lượt thích mới',
                    body: `${appState.user.name || 'Ai đó'} đã thích nhân vật ${char.name} của bạn.`,
                    read: false,
                    createdAt: new Date().toISOString()
                }).catch(() => {});
            }
            saveAppState();
            syncUserProfileToFirestore();
            if (window.NomonchiFirestore) {
                window.NomonchiFirestore.incrementCharacterStats(char.id, { likesCount: delta }).catch(() => {});
            }
            if (appState.activeHomeTab === 'home') renderHomeCharacters();
            if (appState.activeHomeTab === 'profile') renderProfileTab();
            const likedModal = document.getElementById('liked-chars-modal');
            if (likedModal && !likedModal.classList.contains('hidden')) renderLikedModalList();
            const profileModal = document.getElementById('profile-modal');
            if (profileModal && !profileModal.classList.contains('hidden')) {
                const likesEl = document.getElementById('profile-likes-count');
                if (likesEl) likesEl.textContent = char.likesCount || 0;
                updateProfileLikeButtonUI(char);
            }
            showToast(char.liked ? `💖 Đã thích ${char.name}!` : `Đã bỏ thích ${char.name}`);
        }

        function openLikedCharsModal() {
            renderLikedModalList();
            openModal('liked-chars-modal');
        }

        function renderLikedModalList() {
            const list = document.getElementById('liked-modal-list');
            const badge = document.getElementById('liked-count-badge');
            if (!list) return;
            list.innerHTML = '';
            const likedChars = appState.characters.filter(c => Boolean(c.liked));
            if (badge) badge.textContent = `${likedChars.length} nhân vật đã lưu`;
            if (likedChars.length === 0) {
                list.innerHTML = `
                    <div class="col-span-full flex flex-col items-center justify-center text-center py-24 px-4 space-y-3">
                        <div class="w-16 h-16 rounded-full bg-pink-500/10 border border-pink-500/25 flex items-center justify-center">
                            <i class="fa-regular fa-heart text-2xl text-pink-400/80"></i>
                        </div>
                        <p class="text-sm font-semibold text-gray-200">Chưa có nhân vật nào trong danh sách đã thích.</p>
                        <p class="text-xs text-gray-400 max-w-xs">Bấm biểu tượng trái tim trên thẻ nhân vật ở Trang chủ để lưu nhanh vào đây.</p>
                        <button type="button" onclick="closeModal('liked-chars-modal'); switchHomeTab('home')" class="mt-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-semibold shadow-lg shadow-pink-500/20">
                            Khám phá Trang chủ
                        </button>
                    </div>
                `;
                return;
            }
            likedChars.forEach(char => {
                ensureCharacterBrainDefaults(char);
                const row = document.createElement('div');
                row.className = 'p-3.5 rounded-2xl bg-white/5 hover:bg-white/[0.08] border border-white/10 flex items-center justify-between gap-3 transition';
                row.innerHTML = `
                    <div class="flex items-center gap-3 min-w-0 flex-1 cursor-pointer" onclick="closeModal('liked-chars-modal'); openChatWithCharacter('${char.id}')">
                        <img src="${escapeHtml(char.avatar)}" onerror="this.onerror=null;this.src='https://placehold.co/120x120/1f2937/f472b6?text=AI'" class="w-12 h-12 rounded-full object-cover shrink-0 border border-pink-500/40">
                        <div class="min-w-0">
                            <h5 class="font-display font-bold text-sm text-white truncate">${escapeHtml(char.name)}</h5>
                            <p class="text-[11px] text-cyan-300 truncate">${escapeHtml(char.memoryBrain.pronouns)} • ${escapeHtml(char.vibeLabel || 'AI')}</p>
                            ${char.tagline ? `<p class="text-[11px] text-gray-400 truncate mt-0.5">${escapeHtml(char.tagline)}</p>` : ''}
                        </div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                        <button type="button" onclick="closeModal('liked-chars-modal'); openChatWithCharacter('${char.id}')" class="px-3.5 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-semibold">Chat</button>
                        <button type="button" onclick="toggleLikeCharacter('${char.id}')" class="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 text-xs transition" title="Bỏ thích">
                            <i class="fa-solid fa-heart-crack"></i>
                        </button>
                    </div>
                `;
                list.appendChild(row);
            });
        }

        function openAuthModal() {
            backToAuthChoice();
            openModal('auth-modal');
        }

        function backToAuthChoice() {
            document.getElementById('auth-step-choose')?.classList.remove('hidden');
            document.getElementById('auth-step-email')?.classList.add('hidden');
            document.getElementById('auth-back-btn')?.classList.add('hidden');
            document.getElementById('auth-choose-error')?.classList.add('hidden');
            document.getElementById('auth-email-error')?.classList.add('hidden');
        }

        function showEmailAuthStep() {
            document.getElementById('auth-step-choose')?.classList.add('hidden');
            document.getElementById('auth-step-email')?.classList.remove('hidden');
            document.getElementById('auth-back-btn')?.classList.remove('hidden');
            setEmailAuthMode('login');
        }

        function setEmailAuthMode(mode) {
            emailAuthMode = mode;
            const loginBtn = document.getElementById('auth-mode-login-btn');
            const regBtn = document.getElementById('auth-mode-register-btn');
            const subBtn = document.getElementById('auth-email-submit-btn');
            if (mode === 'register') {
                regBtn.className = 'py-1.5 rounded-xl text-xs font-semibold bg-pink-500 text-white transition';
                loginBtn.className = 'py-1.5 rounded-xl text-xs font-semibold text-gray-300 hover:text-white transition';
                subBtn.textContent = 'Tạo tài khoản mới';
            } else {
                loginBtn.className = 'py-1.5 rounded-xl text-xs font-semibold bg-pink-500 text-white transition';
                regBtn.className = 'py-1.5 rounded-xl text-xs font-semibold text-gray-300 hover:text-white transition';
                subBtn.textContent = 'Đăng nhập bằng Email';
            }
        }

        let pendingOnboardAvatar = '';

        function handleOnboardAvatarUpload(event) {
            const file = event.target.files[0];
            if (!file) return;
            compressImageToDataURL(file, 400, 0.82, (dataUrl) => {
                pendingOnboardAvatar = dataUrl;
                const img = document.getElementById('onboard-avatar-preview');
                const ico = document.getElementById('onboard-avatar-icon');
                if (img && ico) {
                    img.src = dataUrl;
                    img.classList.remove('hidden');
                    ico.classList.add('hidden');
                }
            });
        }

        async function loginWithGoogle() {
            const errEl = document.getElementById('auth-choose-error');
            if (errEl) errEl.classList.add('hidden');
            if (!window.NomonchiAuth) {
                if (errEl) {
                    errEl.textContent = 'Hệ thống xác thực chưa sẵn sàng, vui lòng thử lại sau giây lát.';
                    errEl.classList.remove('hidden');
                }
                return;
            }
            try {
                const result = await window.NomonchiAuth.signInWithGoogle();
                if (result?.redirecting) return;
                if (result?.user) {
                    await onAuthenticatedUser(result.user, { isNewRegistration: Boolean(result.isNewUser) });
                }
            } catch (err) {
                if (errEl) {
                    const code = err?.code || '';
                    if (code === 'auth/webview-unsupported') {
                        errEl.textContent = 'Google không cho phép đăng nhập trực tiếp trong WebView của ứng dụng Android. Vui lòng chọn Tiếp tục với Email hoặc mở bản web trên trình duyệt.';
                    } else if (code === 'auth/preview-environment') {
                        errEl.textContent = 'Đăng nhập Google không khả dụng trong bản xem trước. Vui lòng chọn Tiếp tục với Email hoặc mở app trên đường dẫn chính thức (https://).';
                    } else if (code === 'auth/unauthorized-domain') {
                        errEl.textContent = 'Tên miền hiện tại chưa được cấp phép đăng nhập Google (auth/unauthorized-domain). Hãy dùng Tiếp tục với Email hoặc thêm tên miền vào Authorized Domains.';
                    } else if (code === 'auth/popup-closed-by-user') {
                        errEl.textContent = 'Bạn đã đóng cửa sổ đăng nhập Google.';
                    } else {
                        errEl.textContent = `Không thể đăng nhập Google (${code || 'lỗi kết nối'}). Bạn có thể chọn Tiếp tục với Email.`;
                    }
                    errEl.classList.remove('hidden');
                }
            }
        }

        async function handleEmailAuthSubmit(e) {
            e.preventDefault();
            const email = document.getElementById('auth-email-input').value.trim();
            const pass = document.getElementById('auth-pass-input').value;
            const errEl = document.getElementById('auth-email-error');
            if (errEl) errEl.classList.add('hidden');
            if (!email) {
                if (errEl) {
                    errEl.textContent = 'Vui lòng nhập địa chỉ email.';
                    errEl.classList.remove('hidden');
                }
                return;
            }
            if (pass.length < 6) {
                if (errEl) {
                    errEl.textContent = 'Mật khẩu phải có ít nhất 6 ký tự.';
                    errEl.classList.remove('hidden');
                }
                return;
            }

            try {
                let user = null;
                const isReg = emailAuthMode === 'register';
                if (!window.NomonchiAuth) {
                    if (errEl) {
                        errEl.textContent = 'Hệ thống xác thực chưa sẵn sàng. Vui lòng kiểm tra kết nối mạng và thử lại.';
                        errEl.classList.remove('hidden');
                    }
                    return;
                }
                user = isReg
                    ? await window.NomonchiAuth.registerEmail(email, pass)
                    : await window.NomonchiAuth.signInEmail(email, pass);
                await onAuthenticatedUser(user, { isNewRegistration: isReg });
            } catch (err) {
                console.warn('Email auth error:', err);
                if (errEl) {
                    const code = err?.code || '';
                    const errorMap = {
                        'auth/email-already-in-use': 'Email này đã được đăng ký rồi. Hãy chuyển sang tab Đăng nhập.',
                        'auth/invalid-email': 'Địa chỉ email không đúng định dạng.',
                        'auth/weak-password': 'Mật khẩu quá yếu (tối thiểu 6 ký tự).',
                        'auth/invalid-credential': 'Sai email hoặc mật khẩu.',
                        'auth/user-not-found': 'Tài khoản này chưa tồn tại. Hãy chuyển sang tab Đăng ký.',
                        'auth/wrong-password': 'Mật khẩu không đúng.',
                        'auth/operation-not-allowed': 'Chưa bật đăng nhập Email/Password trên Firebase Console.',
                        'auth/unauthorized-domain': 'Tên miền xem trước chưa nằm trong Authorized Domains của Firebase.',
                        'auth/network-request-failed': 'Không thể kết nối máy chủ Firebase (có thể do trình xem trước chặn mạng).',
                        'auth/too-many-requests': 'Thử quá nhiều lần, vui lòng đợi một lát rồi thử lại.'
                    };
                    const baseMsg = errorMap[code] || (emailAuthMode === 'register'
                        ? 'Không thể tạo tài khoản.'
                        : 'Không thể đăng nhập.');
                    errEl.textContent = code ? `${baseMsg} (${code})` : `${baseMsg} (${err?.message || 'lỗi không rõ'})`;
                    errEl.classList.remove('hidden');
                }
            }
        }

        function showOnboardingModalImmediately(user) {
            const nameInput = document.getElementById('onboard-name');
            if (nameInput) {
                nameInput.value = user?.displayName || (user?.email ? user.email.split('@')[0] : '');
            }
            const ageInput = document.getElementById('onboard-age');
            if (ageInput) ageInput.value = '';
            pendingOnboardAvatar = user?.photoURL || '';
            const img = document.getElementById('onboard-avatar-preview');
            const ico = document.getElementById('onboard-avatar-icon');
            if (img && ico) {
                if (pendingOnboardAvatar) {
                    img.src = pendingOnboardAvatar;
                    img.classList.remove('hidden');
                    ico.classList.add('hidden');
                } else {
                    img.classList.add('hidden');
                    ico.classList.remove('hidden');
                }
            }
            onboardSelectedGender = '';
            onboardSelectedPrefGender = 'Tất cả';
            document.querySelectorAll('.onboard-gender-btn').forEach(b => {
                b.className = 'onboard-gender-btn py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs font-semibold text-gray-200 transition';
            });
            selectOnboardPrefGender('Tất cả');
            openModal('onboarding-profile-modal');
            if (nameInput) setTimeout(() => nameInput.focus(), 50);
        }

        async function onAuthenticatedUser(user, { isNewRegistration = false } = {}) {
            if (!user) return;
            currentUser = user;
            appState.userId = user.uid;
            appState.user.uid = user.uid;
            appState.user.isLoggedIn = true;
            closeModal('auth-modal');

            // Nếu là tài khoản đăng ký mới: mở ngay lập tức bước Tạo hồ sơ không chờ mạng
            if (isNewRegistration) {
                showOnboardingModalImmediately(user);
                return;
            }

            // Tài khoản đăng nhập lại: tải hồ sơ đã có trên Firestore để vào thẳng app
            let remoteUser = null;
            if (window.NomonchiFirestore) {
                remoteUser = await window.NomonchiFirestore.loadUserProfile(user.uid).catch(() => null);
            }

            const hasExistingProfile = Boolean(remoteUser && (remoteUser.profileCompleted || remoteUser.name));
            if (hasExistingProfile) {
                if (remoteUser.name) appState.user.name = remoteUser.name;
                if (remoteUser.avatar) appState.user.avatar = remoteUser.avatar;
                else if (user.photoURL) appState.user.avatar = user.photoURL;
                if (typeof remoteUser.age === 'number') appState.user.age = remoteUser.age;
                if (remoteUser.gender) appState.user.gender = remoteUser.gender;
                if (remoteUser.preferredCharGender) appState.user.preferredCharGender = remoteUser.preferredCharGender;
                if (typeof remoteUser.bio === 'string') appState.user.bio = remoteUser.bio;
                if (typeof remoteUser.dorayakiCount === 'number') appState.dorayakiCount = remoteUser.dorayakiCount;
                if (typeof remoteUser.starterBonusGranted === 'boolean') appState.user.starterBonusGranted = remoteUser.starterBonusGranted;
                appState.user.profileCompleted = true;
                applyPreferredGenderFilter(appState.user.preferredCharGender);
                saveAppState();
                updateDorayakiBadges();
                renderProfileTab();
                renderHomeCharacters();
                syncAllWithFirestore(false);
                showToast(`Chào mừng ${appState.user.name} trở lại!`);
            } else {
                showOnboardingModalImmediately(user);
            }
        }

        function selectOnboardGender(gender) {
            onboardSelectedGender = gender;
            document.querySelectorAll('.onboard-gender-btn').forEach(b => {
                if (b.dataset.ogender === gender) {
                    b.className = 'onboard-gender-btn py-2.5 rounded-xl bg-pink-500/30 border border-pink-400 text-xs font-semibold text-white transition';
                } else {
                    b.className = 'onboard-gender-btn py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs font-semibold text-gray-200 transition';
                }
            });
        }

        function selectOnboardPrefGender(pref) {
            onboardSelectedPrefGender = pref;
            document.querySelectorAll('.onboard-pref-btn').forEach(b => {
                if (b.dataset.opref === pref) {
                    b.className = 'onboard-pref-btn py-2.5 rounded-xl bg-pink-500/25 border border-pink-400/60 text-xs font-semibold text-white transition';
                } else {
                    b.className = 'onboard-pref-btn py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs font-semibold text-gray-200 transition';
                }
            });
            applyPreferredGenderFilter(pref, true);
        }

        function applyPreferredGenderFilter(pref, shouldRender = false) {
            appState.user.preferredCharGender = (pref === 'Nam' || pref === 'Nữ') ? pref : 'Tất cả';
            appState.deckIndex = 0;
            saveAppState();
            if (shouldRender) {
                renderHomeCharacters();
                renderSearchTab();
            }
        }

        async function handleOnboardingSave(e) {
            e.preventDefault();
            const name = document.getElementById('onboard-name').value.trim();
            const age = parseInt(document.getElementById('onboard-age').value || '', 10);
            if (!name || !onboardSelectedGender || isNaN(age) || age < 1) {
                showToast('Vui lòng nhập tên, tuổi và chọn giới tính của bạn!', 'warning');
                return;
            }
            if (age < 18) {
                showToast('Ứng dụng chỉ dành cho người dùng từ 18 tuổi trở lên!', 'warning');
                return;
            }

            appState.user.name = name;
            appState.user.age = age;
            if (pendingOnboardAvatar) appState.user.avatar = pendingOnboardAvatar;
            appState.user.gender = onboardSelectedGender;
            appState.user.preferredCharGender = onboardSelectedPrefGender || 'Tất cả';
            appState.user.profileCompleted = true;
            appState.user.isLoggedIn = true;
            if (!appState.referralCode) {
                appState.referralCode = 'NOMO-' + Math.random().toString(36).substring(2, 6).toUpperCase() + Math.floor(10 + Math.random() * 89);
            }
            if (typeof appState.dorayakiCount !== 'number' || appState.dorayakiCount < 0) {
                appState.dorayakiCount = 0;
            }
            let grantedStarterBonus = false;
            if (!appState.user.starterBonusGranted) {
                appState.dorayakiCount += 50;
                appState.user.starterBonusGranted = true;
                grantedStarterBonus = true;
            }

            applyPreferredGenderFilter(appState.user.preferredCharGender, false);
            saveAppState();

            closeModal('onboarding-profile-modal');
            updateUserAvatarsUI();
            updateDorayakiBadges();
            renderProfileTab();
            renderHomeCharacters();
            renderSearchTab();
            showToast(grantedStarterBonus
                ? '🎉 Đã lưu hồ sơ! Tặng bạn 50 xu (Dorayaki) chào mừng!'
                : 'Đã lưu hồ sơ thành công!');

            if (window.NomonchiFirestore) {
                window.NomonchiFirestore.saveUserProfile({
                    name: appState.user.name,
                    avatar: appState.user.avatar || '',
                    bio: appState.user.bio || '',
                    age,
                    gender: onboardSelectedGender,
                    preferredCharGender: appState.user.preferredCharGender,
                    profileCompleted: true,
                    isLoggedIn: true,
                    starterBonusGranted: Boolean(appState.user.starterBonusGranted),
                    dorayakiCount: appState.dorayakiCount,
                    referralCode: appState.referralCode || ''
                }, currentUser?.uid || appState.userId).catch(() => {});
            }
        }

        const APP_I18N = {
            vi: {
                nav_home: 'Trang chủ', nav_search: 'Tìm kiếm', nav_chats: 'Trò chuyện', nav_profile: 'Hồ sơ',
                btn_chat_now: 'Trò chuyện ngay', btn_login_register: 'Đăng nhập / Đăng ký',
                profile_liked: 'Đã thích', btn_settings: 'Cài đặt', profile_created: 'Nhân vật bạn đã tạo',
                settings_sec1: '1. Cài đặt giao diện', settings_blur: 'Độ mờ kính Liquid Glass',
                settings_font: 'Cỡ chữ tin nhắn', settings_perf: 'Tối ưu hiển thị', settings_lang: 'Ngôn ngữ / Language',
                settings_sec2: '2. Giới thiệu ứng dụng', settings_sec2_desc: 'Phiên bản, ý nghĩa tên gọi Nomonchi & quy tắc sử dụng',
                settings_sec3_privacy: '3. Chính sách quyền riêng tư', settings_sec3_desc: 'Bảo mật dữ liệu cục bộ, Firebase & quyền riêng tư', settings_sec4: '4. Tài khoản & Đăng xuất', about_version_label: 'Phiên bản:',
                dora_checkin7: 'Điểm danh 7 ngày', dora_watch_ad: 'Xem quảng cáo kiếm thêm Dorayaki',
                dora_referral: 'Giới thiệu bạn bè (+100 Dorayaki)', dora_tiktok: 'Nhiệm vụ TikTok nhận Dorayaki',
                story_title: 'Câu chuyện & Ý nghĩa',
                story_html: 'Tên <strong>Nomonchi</strong> được ghép từ <strong>No</strong> (Nobita), <strong>Mon</strong> (Doraemon), <strong>C</strong> (Connect - Kết nối) và <strong>i</strong> (Dekisugi), kết hợp cùng đơn vị bánh <strong>Dorayaki</strong> — mang ý nghĩa kết nối người dùng với không gian trò chuyện và nhập vai nhân vật đầy sáng tạo, gần gũi.',
                rules_title: 'Quy tắc sử dụng',
                rules_text: 'Giữ gìn không gian nhập vai an toàn, văn minh và tôn trọng lẫn nhau. Hệ thống tự động bảo vệ cộng đồng và nghiêm cấm mọi nội dung vi phạm pháp luật, gây hại hoặc vượt quá chuẩn mực an toàn.',
                privacy_btn: 'Chính sách quyền riêng tư / Privacy Policy',
                privacy_title: 'Chính sách quyền riêng tư',
                privacy_points: [
                    'Dữ liệu sử dụng (lịch sử trò chuyện, nhân vật đã tạo, bộ nhớ hội thoại và số dư Dorayaki) chỉ được lưu trữ cục bộ trên thiết bị và đồng bộ qua đám mây để phục vụ trải nghiệm của chính bạn.',
                    'Nomonchi tôn trọng quyền riêng tư, không thu thập trái phép, không mua bán hay chia sẻ thông tin cá nhân và nội dung trò chuyện riêng tư của bạn cho bên thứ ba.',
                    'Bạn có toàn quyền quản lý, chỉnh sửa hoặc xóa dữ liệu nhân vật và lịch sử trò chuyện của mình bất cứ lúc nào.'
                ]
            },
            en: {
                nav_home: 'Home', nav_search: 'Search', nav_chats: 'Chats', nav_profile: 'Profile',
                btn_chat_now: 'Chat Now', btn_login_register: 'Sign In / Sign Up',
                profile_liked: 'Liked', btn_settings: 'Settings', profile_created: 'Your Created Characters',
                settings_sec1: '1. Appearance Settings', settings_blur: 'Liquid Glass Blur',
                settings_font: 'Chat Font Size', settings_perf: 'Display Optimization', settings_lang: 'Language',
                settings_sec2: '2. About App', settings_sec2_desc: 'Version, Nomonchi story & usage guidelines',
                settings_sec3_privacy: '3. Privacy Policy', settings_sec3_desc: 'Local & Firebase data protection and privacy', settings_sec4: '4. Account & Sign Out', about_version_label: 'Version:',
                dora_checkin7: '7-Day Check-in', dora_watch_ad: 'Watch Ad for Dorayaki',
                dora_referral: 'Invite Friends (+100 Dorayaki)', dora_tiktok: 'TikTok Missions',
                story_title: 'Story & Meaning',
                story_html: '<strong>Nomonchi</strong> combines <strong>No</strong> (Nobita), <strong>Mon</strong> (Doraemon), <strong>C</strong> (Connect) and <strong>i</strong> (Dekisugi), paired with <strong>Dorayaki</strong> — symbolizing a warm, creative bridge connecting you with expressive AI roleplay companions.',
                rules_title: 'Usage Guidelines',
                rules_text: 'Maintain a safe, respectful, and positive roleplay space. The system automatically protects the community and strictly prohibits unlawful, harmful, or unsafe content.',
                privacy_btn: 'Privacy Policy / Chính sách quyền riêng tư',
                privacy_title: 'Privacy Policy',
                privacy_points: [
                    'Your usage data (chat history, custom characters, conversation memory, and Dorayaki balance) is stored locally on your device and synced via cloud solely for your personal experience.',
                    'Nomonchi respects your privacy and never unauthorizedly collects, sells, or shares your personal information or private chats with third parties.',
                    'You have full control to manage, edit, or delete your characters and chat history at any time.'
                ]
            },
            'zh-CN': {
                nav_home: '首页', nav_search: '搜索', nav_chats: '聊天', nav_profile: '个人资料',
                btn_chat_now: '立即聊天', btn_login_register: '登录 / 注册',
                profile_liked: '已喜欢', btn_settings: '设置', profile_created: '你创建的角色',
                settings_sec1: '1. 界面设置', settings_blur: '液态玻璃模糊度',
                settings_font: '消息字体大小', settings_perf: '显示优化', settings_lang: '语言 / Language',
                settings_sec2: '2. 关于应用', settings_sec2_desc: '版本、Nomonchi 由来与使用规范',
                settings_sec3_privacy: '3. 隐私政策', settings_sec3_desc: '本地与云端数据安全及隐私保护', settings_sec4: '4. 账号与退出', about_version_label: '版本:',
                dora_checkin7: '7日签到', dora_watch_ad: '观看广告赚取铜锣烧',
                dora_referral: '邀请好友 (+100 铜锣烧)', dora_tiktok: 'TikTok 任务奖励',
                story_title: '故事与寓意',
                story_html: '<strong>Nomonchi</strong> 由 <strong>No</strong>（大雄）、<strong>Mon</strong>（哆啦A梦）、<strong>C</strong>（Connect 连接）和 <strong>i</strong>（出木杉）组合而成，搭配 <strong>Dorayaki</strong>（铜锣烧），寓意连接用户与充满创意与温度的角色扮演聊天空间。',
                rules_title: '使用规范',
                rules_text: '请保持安全、友善、相互尊重的聊天环境。系统会自动守护社区安全，严禁任何违法、伤害他人或超出安全底线的内容。',
                privacy_btn: '隐私政策 / Privacy Policy',
                privacy_title: '隐私政策',
                privacy_points: [
                    '您的使用数据（聊天记录、自建角色、对话记忆及铜锣烧余额）仅保存在本地设备并通过云端同步，只用于您的个人体验。',
                    'Nomonchi 尊重您的隐私，绝不非法收集、出售或向第三方分享您的个人信息及私密聊天内容。',
                    '您随时拥有管理、编辑或删除角色与聊天记录的全部权利。'
                ]
            },
            'zh-TW': {
                nav_home: '首頁', nav_search: '搜尋', nav_chats: '聊天', nav_profile: '個人檔案',
                btn_chat_now: '立即聊天', btn_login_register: '登入 / 註冊',
                profile_liked: '已喜歡', btn_settings: '設定', profile_created: '你建立的角色',
                settings_sec1: '1. 介面設定', settings_blur: '液態玻璃模糊度',
                settings_font: '訊息字體大小', settings_perf: '顯示最佳化', settings_lang: '語言 / Language',
                settings_sec2: '2. 關於應用程式', settings_sec2_desc: '版本、Nomonchi 故事與使用規範',
                settings_sec3_privacy: '3. 隱私權政策', settings_sec3_desc: '本機與雲端資料安全及隱私保護', settings_sec4: '4. 帳號與登出', about_version_label: '版本:',
                dora_checkin7: '7日簽到', dora_watch_ad: '觀看廣告領取銅鑼燒',
                dora_referral: '邀請好友 (+100 銅鑼燒)', dora_tiktok: 'TikTok 任務獎勵',
                story_title: '故事與意義',
                story_html: '<strong>Nomonchi</strong> 由 <strong>No</strong>（大雄）、<strong>Mon</strong>（哆啦A夢）、<strong>C</strong>（Connect 連結）與 <strong>i</strong>（出木杉）組合而成，結合 <strong>Dorayaki</strong>（銅鑼燒），象徵將使用者連結至充滿創意與溫度的角色扮演對話空間。',
                rules_title: '使用規範',
                rules_text: '請共同維護安全、友善且互相尊重的互動環境。系統會自動守護社群安全，嚴禁任何違法、造成傷害或違反安全準則的內容。',
                privacy_btn: '隱私權政策 / Privacy Policy',
                privacy_title: '隱私權政策',
                privacy_points: [
                    '您的使用資料（聊天紀錄、自建角色、對話記憶與銅鑼燒餘額）僅儲存於本機裝置並透過雲端同步，專屬於您的個人體驗。',
                    'Nomonchi 尊重您的隱私，絕不未經授權蒐集、販售或向第三方分享您的個人資訊與私密對話內容。',
                    '您隨時保有管理、編輯或刪除角色與聊天紀錄的完整權利。'
                ]
            },
            ja: {
                nav_home: 'ホーム', nav_search: '検索', nav_chats: 'トーク', nav_profile: 'プロフィール',
                btn_chat_now: '今すぐ話す', btn_login_register: 'ログイン / 登録',
                profile_liked: 'お気に入り', btn_settings: '設定', profile_created: '作成したキャラクター',
                settings_sec1: '1. 表示設定', settings_blur: 'Liquid Glass ぼかし',
                settings_font: '文字サイズ', settings_perf: '表示最適化', settings_lang: '言語 / Language',
                settings_sec2: '2. アプリについて', settings_sec2_desc: 'バージョン・Nomonchiの意味・利用ルール',
                settings_sec3_privacy: '3. プライバシーポリシー', settings_sec3_desc: '端末・Firebase データ保護とプライバシー', settings_sec4: '4. アカウント・ログアウト', about_version_label: 'バージョン:',
                dora_checkin7: '7日間ログイン', dora_watch_ad: '広告を見てどら焼き獲得',
                dora_referral: '友達招待 (+100 どら焼き)', dora_tiktok: 'TikTok ミッション',
                story_title: 'ストーリー＆意味',
                story_html: '<strong>Nomonchi</strong> は <strong>No</strong>（のび太）、<strong>Mon</strong>（ドラえもん）、<strong>C</strong>（Connect・つながり）、<strong>i</strong>（出木杉）を組み合わせ、<strong>Dorayaki</strong>（どら焼き）とともに、創造的で温かなAIロールプレイ空間をつなぐという意味が込められています。',
                rules_title: '利用ルール',
                rules_text: '安全で礼儀正しく、お互いを尊重する会話空間を保ちましょう。コミュニティ保護のため、違法・有害・安全基準に反する内容は自動的に制限されます。',
                privacy_btn: 'プライバシーポリシー / Privacy Policy',
                privacy_title: 'プライバシーポリシー',
                privacy_points: [
                    '利用データ（会話履歴、作成キャラ、会話メモリ、どら焼き残高）は端末内およびクラウドにのみ保存され、ご本人の体験のために同期されます。',
                    'Nomonchi はプライバシーを尊重し、個人情報やプライベートな会話内容を第三者へ無断収集・販売・共有しません。',
                    'キャラクターや会話履歴の管理・編集・削除はいつでもご自身で行えます。'
                ]
            }
        };

        let privacyBilingualMode = false;

        function togglePrivacyPolicyCard() {
            const drawer = document.getElementById('privacy-policy-drawer');
            const chev = document.getElementById('privacy-btn-chevron');
            if (!drawer) return;
            const willOpen = drawer.classList.contains('hidden');
            drawer.classList.toggle('hidden');
            if (chev) chev.style.transform = willOpen ? 'rotate(180deg)' : '';
            if (willOpen) renderPrivacyPolicyContent();
        }

        function togglePrivacyBilingual() {
            privacyBilingualMode = !privacyBilingualMode;
            renderPrivacyPolicyContent();
        }

        function renderPrivacyPolicyContent() {
            const box = document.getElementById('privacy-policy-content');
            const titleEl = document.getElementById('privacy-drawer-title');
            if (!box) return;
            const lang = appState.appSettings?.language || 'vi';
            const dict = APP_I18N[lang] || APP_I18N.vi;
            if (titleEl) titleEl.textContent = privacyBilingualMode ? 'Chính sách quyền riêng tư / Privacy Policy' : dict.privacy_title;

            if (privacyBilingualMode) {
                box.innerHTML = `
                    <div class="space-y-1">
                        <div class="font-bold text-cyan-200 text-[11px]">Tiếng Việt</div>
                        <ul class="list-disc pl-4 space-y-1">${APP_I18N.vi.privacy_points.map(p => `<li>${p}</li>`).join('')}</ul>
                    </div>
                    <div class="space-y-1 pt-2 border-t border-white/10">
                        <div class="font-bold text-pink-200 text-[11px]">English</div>
                        <ul class="list-disc pl-4 space-y-1">${APP_I18N.en.privacy_points.map(p => `<li>${p}</li>`).join('')}</ul>
                    </div>
                `;
            } else {
                box.innerHTML = `<ul class="list-disc pl-4 space-y-1.5">${dict.privacy_points.map(p => `<li>${p}</li>`).join('')}</ul>`;
            }
        }

        function applyAppLanguage() {
            const lang = appState.appSettings?.language || 'vi';
            const dict = APP_I18N[lang] || APP_I18N.vi;
            document.documentElement.lang = lang;

            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.getAttribute('data-i18n');
                if (dict[key]) el.textContent = dict[key];
            });

            const storyT = document.getElementById('about-story-title');
            const storyB = document.getElementById('about-story-body');
            const rulesT = document.getElementById('about-rules-title');
            const rulesB = document.getElementById('about-rules-body');
            const privBtn = document.getElementById('privacy-btn-label');

            if (storyT) storyT.textContent = dict.story_title;
            if (storyB) storyB.innerHTML = dict.story_html;
            if (rulesT) rulesT.textContent = dict.rules_title;
            if (rulesB) rulesB.textContent = dict.rules_text;
            if (privBtn) privBtn.textContent = dict.settings_sec3_privacy;

            renderPrivacyPolicyContent();
        }

        function applyAppSettings() {
            const s = appState.appSettings || { glassBlur: 24, fontSize: 14, perfMode: 'auto', language: 'vi' };
            document.documentElement.style.setProperty('--glass-blur', (s.glassBlur || 24) + 'px');
            document.documentElement.style.setProperty('--chat-font-size', (s.fontSize || 14) + 'px');
            if (s.perfMode === 'smooth') {
                document.documentElement.setAttribute('data-perf-tier', 'low');
            } else if (s.perfMode === 'high') {
                document.documentElement.setAttribute('data-perf-tier', 'normal');
            } else {
                detectAndApplyDeviceProfile();
            }
            if (s.showInnerThought === false) {
                document.documentElement.setAttribute('data-hide-thought', 'true');
            } else {
                document.documentElement.removeAttribute('data-hide-thought');
            }
            applyAppLanguage();
        }

        function openAboutSubpage() {
            document.getElementById('app-settings-main-view').classList.add('hidden');
            document.getElementById('app-settings-feedback-view')?.classList.add('hidden');
            document.getElementById('app-settings-about-view').classList.remove('hidden');
            document.getElementById('app-settings-back-btn').classList.remove('hidden');
            document.getElementById('app-settings-modal-title').innerHTML = '<i class="fa-solid fa-circle-info text-amber-300"></i> Giới Thiệu Ứng Dụng';
        }

        function openFeedbackSubpage() {
            document.getElementById('app-settings-main-view').classList.add('hidden');
            document.getElementById('app-settings-about-view').classList.add('hidden');
            document.getElementById('app-settings-feedback-view')?.classList.remove('hidden');
            document.getElementById('app-settings-back-btn').classList.remove('hidden');
            document.getElementById('app-settings-modal-title').innerHTML = '<i class="fa-solid fa-comment-dots text-emerald-300"></i> Góp Ý Ứng Dụng';
            const statusEl = document.getElementById('feedback-status-msg');
            if (statusEl) statusEl.classList.add('hidden');
        }

        function closeAboutSubpage() {
            document.getElementById('app-settings-about-view').classList.add('hidden');
            document.getElementById('app-settings-feedback-view')?.classList.add('hidden');
            document.getElementById('app-settings-main-view').classList.remove('hidden');
            document.getElementById('app-settings-back-btn').classList.add('hidden');
            document.getElementById('app-settings-modal-title').innerHTML = '<i class="fa-solid fa-gear text-pink-400"></i> Cài Đặt Ứng Dụng';
        }

        async function submitAppFeedback(e) {
            e.preventDefault();
            const typeEl = document.getElementById('feedback-type-select');
            const msgEl = document.getElementById('feedback-message-input');
            const contactEl = document.getElementById('feedback-contact-input');
            const statusEl = document.getElementById('feedback-status-msg');
            const btn = document.getElementById('feedback-submit-btn');

            const message = (msgEl?.value || '').trim();
            if (!message) {
                if (statusEl) {
                    statusEl.className = 'text-xs rounded-xl px-3 py-2 bg-rose-500/15 border border-rose-500/30 text-rose-200';
                    statusEl.textContent = 'Vui lòng nhập nội dung góp ý trước khi gửi.';
                }
                return;
            }

            if (btn) {
                btn.disabled = true;
                btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang gửi...';
            }

            const entry = {
                id: 'fb_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
                type: typeEl?.value || 'other',
                message,
                contact: (contactEl?.value || '').trim(),
                userId: appState.userId || currentUser?.uid || 'guest',
                userName: appState.user?.name || 'Khách',
                appVersion: 'v1.0.40',
                createdAt: new Date().toISOString()
            };

            let savedCloud = false;
            if (window.NomonchiFirestore && typeof window.NomonchiFirestore.saveAppFeedback === 'function') {
                try {
                    await window.NomonchiFirestore.saveAppFeedback(entry);
                    savedCloud = true;
                } catch (err) {
                    console.warn('saveAppFeedback failed:', err);
                }
            }

            // Luôn lưu thêm bản sao cục bộ để không mất góp ý khi offline
            try {
                const key = 'nomonchi_app_feedback';
                const prev = JSON.parse(localStorage.getItem(key) || '[]');
                prev.push(entry);
                localStorage.setItem(key, JSON.stringify(prev.slice(-50)));
            } catch (err) {}

            if (msgEl) msgEl.value = '';
            if (contactEl) contactEl.value = '';
            if (statusEl) {
                statusEl.className = 'text-xs rounded-xl px-3 py-2 bg-emerald-500/15 border border-emerald-400/30 text-emerald-200';
                statusEl.textContent = savedCloud
                    ? 'Cảm ơn bạn! Góp ý đã được gửi thành công.'
                    : 'Đã lưu góp ý tạm trên thiết bị (sẽ cần đồng bộ khi có mạng/quyền Firestore).';
            }
            if (typeof showToast === 'function') {
                showToast(savedCloud ? '💌 Đã gửi góp ý thành công!' : '📝 Đã lưu góp ý tạm cục bộ!');
            }
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Gửi góp ý';
            }
        }

        function openAppSettingsModal() {
            closeAboutSubpage();
            const s = appState.appSettings || { glassBlur: 24, fontSize: 14, perfMode: 'auto' };
            document.getElementById('setting-glass-blur').value = s.glassBlur || 24;
            document.getElementById('glass-blur-label').textContent = (s.glassBlur || 24) + 'px';
            document.getElementById('setting-font-size').value = String(s.fontSize || 14);
            document.getElementById('setting-perf-mode').value = s.perfMode || 'auto';
            const langSel = document.getElementById('setting-language');
            if (langSel) langSel.value = s.language || 'vi';
            const thoughtChk = document.getElementById('setting-inner-thought');
            if (thoughtChk) thoughtChk.checked = s.showInnerThought !== false;

            const statusEl = document.getElementById('settings-account-status');
            const authBtn = document.getElementById('settings-auth-action-btn');
            if (appState.user.isLoggedIn) {
                statusEl.textContent = `Đã đăng nhập: ${appState.user.name}`;
                authBtn.textContent = 'Đăng xuất';
            } else {
                statusEl.textContent = `Chế độ Khách (${appState.user.name})`;
                authBtn.textContent = 'Đăng nhập / Đổi TK';
            }
            openModal('app-settings-modal');
        }

        function updateAppAppearanceSetting(key, value) {
            if (!appState.appSettings) appState.appSettings = { glassBlur: 24, fontSize: 14, perfMode: 'auto' };
            if (key === 'glassBlur') {
                appState.appSettings.glassBlur = parseInt(value, 10) || 24;
                document.getElementById('glass-blur-label').textContent = appState.appSettings.glassBlur + 'px';
            } else if (key === 'fontSize') {
                appState.appSettings.fontSize = parseInt(value, 10) || 14;
            } else if (key === 'perfMode') {
                appState.appSettings.perfMode = value;
            } else if (key === 'language') {
                appState.appSettings.language = value || 'vi';
            } else if (key === 'showInnerThought') {
                appState.appSettings.showInnerThought = Boolean(value);
            }
            applyAppSettings();
            saveAppState();
            syncUserProfileToFirestore();
        }

        async function handleAccountSwitchOrLogout() {
            if (isUserAuthenticated()) {
                if (window.NomonchiAuth) {
                    sessionAdminUnlockedUid = '';
            await window.NomonchiAuth.logout().catch(() => {});
                }
                currentUser = null;
                appState.user.isLoggedIn = false;
                appState.user.uid = '';
                appState.user.name = 'Bạn';
                appState.user.bio = '';
                appState.user.avatar = '';
                appState.user.age = null;
                appState.user.gender = '';
                appState.user.profileCompleted = false;
                appState.user.starterBonusGranted = false;
                appState.userId = '';
                appState.dorayakiCount = 0;
                appState.lastDailyCheckin = '';
                appState.checkinStreak = 0;
                appState.referralCode = '';
                appState.usedReferralCode = '';
                appState.likedCharIds = [];
                appState.followedCharIds = [];
                appState.notifications = [];
                appState.tiktokSubmissions = [];
                // Xóa lịch sử chat riêng của tài khoản cũ khỏi bộ nhớ cục bộ để tránh lộ sang tài khoản sau
                if (Array.isArray(appState.characters)) {
                    appState.characters.forEach(c => {
                        c.liked = false;
                        c.isFollowed = false;
                        c.affection = 0;
                        c.lastDelta = null;
                        c.storySummary = '';
                        if (Array.isArray(c.memories)) {
                            c.memories = c.memories.filter(m => !m.fromChat);
                        }
                        if (c.memoryBrain && Array.isArray(c.memoryBrain.memories)) {
                            c.memoryBrain.memories = c.memoryBrain.memories.filter(m => !m.fromChat);
                        }
                        c.messages = [{
                            id: 'msg_init_' + c.id,
                            sender: 'ai',
                            text: c.greeting || '<mỉm cười nhẹ> Chào bạn.',
                            timestamp: getCurrentTime()
                        }];
                    });
                }
                saveAppState();
                updateUserAvatarsUI();
                updateChatsNavBadge();
                updateDorayakiBadges();
                renderSidebarCharacters();
                renderProfileTab();
                renderHomeCharacters();
                if (appState.currentView === 'chat') {
                    renderMessages();
                    updateHeaderUI();
                }
                closeModal('app-settings-modal');
                showToast('Đã đăng xuất và dọn phiên chat riêng trên máy.');
            } else {
                closeModal('app-settings-modal');
                openAuthModal();
            }
        }

        const CHECKIN_7_REWARDS = [50, 10, 25, 10, 10, 15, 100];
        const ADMIN_PIN_SHA256 = 'bb2ca4c53ba03123316a93e6063e84ac80cb9acec62859d1b47532c67ca5d3e6';
        const TIKTOK_REWARD_MAP = { 500: 50, 1000: 100, 4000: 400, 10000: 4000 };
        let selectedTiktokMilestone = 500;
        let pendingTiktokScreenshot = '';
        let aboutSecretTapCount = 0;
        let aboutSecretTapTimer = null;
        const DORAYAKI_ICON_HTML = '<svg class="inline-block w-4 h-4 align-[-2px] shrink-0" viewBox="0 0 32 32" fill="none" aria-hidden="true"><ellipse cx="16" cy="20.5" rx="12.5" ry="6" fill="#C97B2B" stroke="#7C3E0B" stroke-width="1.4"/><ellipse cx="16" cy="17.5" rx="12" ry="4.5" fill="#5A1F1A"/><ellipse cx="16" cy="13.5" rx="12.5" ry="7" fill="#E59A3C" stroke="#7C3E0B" stroke-width="1.4"/><ellipse cx="12.5" cy="10.5" rx="4.5" ry="1.8" fill="#F8C678" opacity="0.65"/></svg>';
        let adWatchTimer = null;

        let currentUser = null;
        let emailAuthMode = 'login';
        let onboardSelectedGender = '';
        let onboardSelectedPrefGender = 'Tất cả';

        function isUserAuthenticated() {
            return Boolean(currentUser || (appState.user && appState.user.isLoggedIn && appState.user.uid));
        }

        function updateDorayakiBadges() {
            const authed = isUserAuthenticated();
            const val = authed ? (typeof appState.dorayakiCount === 'number' ? appState.dorayakiCount : 0) : '?';
            ['chat-dorayaki-count', 'profile-dorayaki-count', 'modal-dorayaki-balance', 'profile-modal-dorayaki-balance'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.textContent = val;
            });
        }

        function openDorayakiModal() {
            if (!isUserAuthenticated()) {
                openAuthModal();
                return;
            }
            const char = getActiveChar();
            updateDorayakiBadges();
            const nameEl = document.getElementById('dorayaki-char-name');
            if (nameEl && char) nameEl.textContent = char.name;

            const activeTier = char ? (char.dorayakiTier || 1) : 1;
            document.querySelectorAll('.dorayaki-tier-btn').forEach(btn => {
                const t = parseInt(btn.dataset.tier, 10);
                if (t === activeTier) {
                    btn.classList.add('ring-2', 'ring-amber-400', 'bg-amber-500/15');
                } else {
                    btn.classList.remove('ring-2', 'ring-amber-400', 'bg-amber-500/15');
                }
            });
            openModal('dorayaki-modal');
        }

        function activateDorayakiTier(cost) {
            const char = getActiveChar();
            if (!char) return;
            char.dorayakiTier = cost;
            saveAppState();
            syncCharacterBrainToFirestore(char);
            closeModal('dorayaki-modal');
        }

        async function openProfileDorayakiModal() {
            if (!isUserAuthenticated()) {
                openAuthModal();
                return;
            }
            updateDorayakiBadges();
            renderCheckin7Days();
            renderReferralSection();
            renderUserTiktokSubmissions();
            openModal('dorayaki-profile-modal');

            if (window.NomonchiFirestore) {
                try {
                    const refBonus = await window.NomonchiFirestore.claimReferralPendingBonus(appState.referralCode);
                    const ttBonus = await window.NomonchiFirestore.claimApprovedTiktokRewards(appState.userId);
                    if (refBonus > 0 || ttBonus > 0) {
                        appState.dorayakiCount = (appState.dorayakiCount || 0) + refBonus + ttBonus;
                        saveAppState();
                        updateDorayakiBadges();
                        syncUserProfileToFirestore();
                    }
                    const mySubs = await window.NomonchiFirestore.loadUserTiktokSubmissions(appState.userId);
                    if (mySubs.length > 0) {
                        appState.tiktokSubmissions = mySubs;
                        saveAppState();
                        renderUserTiktokSubmissions();
                    }
                } catch (e) {}
            }
        }

        function renderReferralSection() {
            const codeEl = document.getElementById('my-referral-code');
            const inputEl = document.getElementById('referral-code-input');
            const btnEl = document.getElementById('btn-apply-referral');
            if (codeEl) codeEl.textContent = appState.referralCode || 'NOMO-0000';
            if (appState.usedReferralCode) {
                if (inputEl) {
                    inputEl.value = appState.usedReferralCode;
                    inputEl.disabled = true;
                }
                if (btnEl) {
                    btnEl.textContent = 'Đã nhận thưởng';
                    btnEl.disabled = true;
                    btnEl.classList.add('opacity-50');
                }
            }
        }

        function copyReferralCode() {
            const code = appState.referralCode || '';
            if (!code) return;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(code).catch(() => {});
            } else {
                const ta = document.createElement('textarea');
                ta.value = code;
                document.body.appendChild(ta);
                ta.select();
                try { document.execCommand('copy'); } catch (e) {}
                document.body.removeChild(ta);
            }
            showToast(`Đã sao chép mã giới thiệu: ${code}`);
        }

        async function applyReferralCode() {
            if (appState.usedReferralCode) {
                showToast('Tài khoản/thiết bị này đã nhận thưởng nhập mã giới thiệu rồi!', 'warning');
                return;
            }
            const inputEl = document.getElementById('referral-code-input');
            const entered = (inputEl?.value || '').trim().toUpperCase();
            if (!entered || entered.length < 5) {
                showToast('Vui lòng nhập mã giới thiệu hợp lệ!', 'warning');
                return;
            }
            if (entered === (appState.referralCode || '').toUpperCase()) {
                showToast('Không thể tự nhập mã giới thiệu của chính mình!', 'warning');
                return;
            }

            if (window.NomonchiFirestore) {
                try {
                    const docData = await window.NomonchiFirestore.getReferralDoc(entered);
                    if (!docData) {
                        showToast('Mã giới thiệu không tồn tại trên hệ thống!', 'warning');
                        return;
                    }
                    await window.NomonchiFirestore.creditReferralOwner(entered, 100);
                } catch (e) {}
            }

            appState.usedReferralCode = entered;
            appState.dorayakiCount = (appState.dorayakiCount || 0) + 100;
            saveAppState();
            updateDorayakiBadges();
            renderReferralSection();
            syncUserProfileToFirestore();
            showToast('Thành công! Cả bạn và người giới thiệu đều nhận +100 Dorayaki!');
        }

        function selectTiktokMilestone(ms) {
            selectedTiktokMilestone = ms;
            document.querySelectorAll('.tiktok-ms-btn').forEach(btn => {
                const val = parseInt(btn.dataset.ms, 10);
                if (val === ms) {
                    btn.className = 'tiktok-ms-btn p-2 rounded-xl bg-cyan-500/20 border border-cyan-400/60 text-left transition';
                } else {
                    btn.className = 'tiktok-ms-btn p-2 rounded-xl bg-white/5 border border-white/10 text-left transition';
                }
            });
        }

        function handleTiktokScreenshotUpload(event) {
            const file = event.target.files[0];
            if (!file) return;
            compressImageToDataURL(file, 720, 0.68, (dataUrl) => {
                pendingTiktokScreenshot = dataUrl;
                const wrap = document.getElementById('tiktok-preview-wrap');
                const img = document.getElementById('tiktok-preview-img');
                const lbl = document.getElementById('tiktok-upload-label');
                if (img) img.src = dataUrl;
                if (wrap) wrap.classList.remove('hidden');
                if (lbl) lbl.textContent = 'Đã chọn ảnh (nén gọn)';
            });
        }

        async function submitTiktokMission() {
            const urlInput = document.getElementById('tiktok-video-url');
            const videoUrl = (urlInput?.value || '').trim();
            if (!videoUrl || !/^https?:\/\//i.test(videoUrl)) {
                showToast('Vui lòng dán link video TikTok hợp lệ!', 'warning');
                return;
            }
            if (!pendingTiktokScreenshot) {
                showToast('Vui lòng tải ảnh chụp màn hình video TikTok!', 'warning');
                return;
            }
            const dup = (appState.tiktokSubmissions || []).some(s =>
                Number(s.milestone) === selectedTiktokMilestone && (s.status === 'pending' || s.status === 'approved')
            );
            if (dup) {
                showToast(`Mốc ${selectedTiktokMilestone.toLocaleString('vi-VN')} lượt xem đang chờ duyệt hoặc đã duyệt rồi!`, 'warning');
                return;
            }

            const sub = {
                id: 'tt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                userId: appState.userId || 'default_user',
                userName: appState.user.name || 'Bạn',
                milestone: selectedTiktokMilestone,
                reward: TIKTOK_REWARD_MAP[selectedTiktokMilestone] || 50,
                videoUrl,
                screenshot: pendingTiktokScreenshot,
                status: 'pending',
                createdAt: new Date().toISOString()
            };

            appState.tiktokSubmissions.unshift(sub);
            saveAppState();

            if (window.NomonchiFirestore) {
                await window.NomonchiFirestore.saveTiktokSubmission(sub).catch(() => {});
            }

            if (urlInput) urlInput.value = '';
            pendingTiktokScreenshot = '';
            document.getElementById('tiktok-preview-wrap')?.classList.add('hidden');
            const lbl = document.getElementById('tiktok-upload-label');
            if (lbl) lbl.textContent = 'Tải ảnh chụp màn hình';

            renderUserTiktokSubmissions();
            showToast('Đã gửi đơn xác minh TikTok (Chờ duyệt)!');
        }

        function renderUserTiktokSubmissions() {
            const list = document.getElementById('tiktok-user-submissions');
            if (!list) return;
            const subs = (appState.tiktokSubmissions || []).filter(s => !s.userId || s.userId === appState.userId);
            list.innerHTML = '';
            if (subs.length === 0) return;

            subs.forEach(s => {
                const statusMap = {
                    pending: { text: 'Chờ duyệt', cls: 'bg-amber-500/20 text-amber-200 border-amber-400/35' },
                    approved: { text: 'Đã duyệt', cls: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35' },
                    rejected: { text: 'Từ chối', cls: 'bg-rose-500/20 text-rose-200 border-rose-400/35' }
                };
                const st = statusMap[s.status] || statusMap.pending;
                const row = document.createElement('div');
                row.className = 'p-2 rounded-xl bg-black/35 border border-white/10 flex items-center justify-between gap-2 text-[11px]';
                row.innerHTML = `
                    <div class="min-w-0">
                        <span class="font-bold text-white">${Number(s.milestone).toLocaleString('vi-VN')} views</span>
                        <span class="text-amber-300 ml-1">(+${Number(s.reward).toLocaleString('vi-VN')})</span>
                    </div>
                    <span class="px-2 py-0.5 rounded-full border text-[10px] font-semibold shrink-0 ${st.cls}">${st.text}</span>
                `;
                list.appendChild(row);
            });
        }

        function isAuthorizedAdmin() {
            if (!currentUser) return false;
            const uid = currentUser.uid || '';
            return Boolean(uid && sessionAdminUnlockedUid && sessionAdminUnlockedUid === uid);
        }

        function handleAboutSecretTap() {
            aboutSecretTapCount += 1;
            clearTimeout(aboutSecretTapTimer);
            aboutSecretTapTimer = setTimeout(() => { aboutSecretTapCount = 0; }, 2200);
            if (aboutSecretTapCount >= 5) {
                aboutSecretTapCount = 0;
                if (!isUserAuthenticated()) {
                    showToast('Vui lòng đăng nhập tài khoản trước khi truy cập Admin.', 'warning');
                    openAuthModal();
                    return;
                }
                document.getElementById('admin-pin-input').value = '';
                openModal('admin-pin-modal');
            }
        }

        async function sha256Hex(str) {
            const data = new TextEncoder().encode(str);
            const buf = await crypto.subtle.digest('SHA-256', data);
            return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
        }

        async function verifyAdminPin(e) {
            e.preventDefault();
            if (!isUserAuthenticated()) {
                closeModal('admin-pin-modal');
                openAuthModal();
                return;
            }
            const pin = document.getElementById('admin-pin-input').value.trim();
            const pinHash = await sha256Hex(pin).catch(() => '');
            if (pinHash && pinHash === ADMIN_PIN_SHA256) {
                const uid = currentUser?.uid || '';
                if (!uid) {
                    showToast('Vui lòng đăng nhập tài khoản Firebase trước khi mở Admin.', 'warning');
                    return;
                }
                sessionAdminUnlockedUid = uid;
                closeModal('admin-pin-modal');
                closeModal('app-settings-modal');
                switchAdminTab('tiktok');
                loadAdminTiktokSubmissions();
                openModal('admin-tiktok-modal');
            } else {
                showToast('Sai mã PIN Admin!', 'warning');
            }
        }

        function switchAdminTab(tab) {
            const tTiktok = document.getElementById('admin-tab-tiktok');
            const tAnnounce = document.getElementById('admin-tab-announce');
            const bTiktok = document.getElementById('admin-tab-btn-tiktok');
            const bAnnounce = document.getElementById('admin-tab-btn-announce');
            if (tab === 'announce') {
                tTiktok?.classList.add('hidden');
                tAnnounce?.classList.remove('hidden');
                if (bAnnounce) bAnnounce.className = 'px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md transition';
                if (bTiktok) bTiktok.className = 'px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 transition';
            } else {
                tAnnounce?.classList.add('hidden');
                tTiktok?.classList.remove('hidden');
                if (bTiktok) bTiktok.className = 'px-3.5 py-2 rounded-xl text-xs font-semibold bg-cyan-600 text-white shadow-md transition';
                if (bAnnounce) bAnnounce.className = 'px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 transition';
            }
        }

        async function sendSystemAnnouncement() {
            if (!isAuthorizedAdmin()) {
                showToast('Chỉ tài khoản Admin đã xác thực mới có quyền gửi thông báo.', 'warning');
                return;
            }
            const titleEl = document.getElementById('admin-announce-title');
            const bodyEl = document.getElementById('admin-announce-body');
            const title = (titleEl?.value || '').trim();
            const body = (bodyEl?.value || '').trim();
            if (!title || !body) {
                showToast('Vui lòng nhập đầy đủ tiêu đề và nội dung thông báo!', 'warning');
                return;
            }
            const ann = {
                id: 'ann_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                title,
                body,
                senderUid: currentUser?.uid || appState.user?.uid || '',
                createdAt: new Date().toISOString()
            };

            appState.systemAnnouncements = [ann, ...(appState.systemAnnouncements || [])];
            saveAppState();
            if (titleEl) titleEl.value = '';
            if (bodyEl) bodyEl.value = '';
            updateBellUnreadDot();
            renderNotificationsList();

            let syncedRemote = true;
            let remoteErrMsg = '';
            if (window.NomonchiFirestore) {
                try {
                    await window.NomonchiFirestore.saveSystemAnnouncement(ann);
                } catch (err) {
                    syncedRemote = false;
                    remoteErrMsg = err?.code || err?.message || 'permission-denied';
                    console.error('Lỗi gửi thông báo lên Firestore:', err);
                }
            }
            showToast(syncedRemote
                ? 'Đã gửi thông báo cập nhật mới tới tất cả người dùng!'
                : `Chưa gửi được lên máy chủ (${remoteErrMsg}) — cần mở quyền ghi collection system_announcements trong Firestore Rules.`,
                syncedRemote ? 'success' : 'warning'
            );
        }

        function updateBellUnreadDot() {
            const dot = document.getElementById('bell-unread-dot');
            if (!dot) return;
            const lastRead = appState.lastReadAnnouncementAt || '';
            const hasUnreadAnn = (appState.systemAnnouncements || []).some(a => (a.createdAt || '') > lastRead);
            const hasUnreadPersonal = (appState.notifications || []).some(n => !n.read);
            if (hasUnreadAnn || hasUnreadPersonal) dot.classList.remove('hidden');
            else dot.classList.add('hidden');
        }

        async function openNotificationsModal() {
            openModal('notifications-modal');
            renderNotificationsList();
            updateBellUnreadDot();
            if (window.NomonchiFirestore) {
                try {
                    const uid = currentUser?.uid || appState.user?.uid;
                    const [annsRes, personalRes] = await Promise.allSettled([
                        window.NomonchiFirestore.loadSystemAnnouncements(),
                        uid ? window.NomonchiFirestore.loadUserNotifications(uid) : Promise.resolve([])
                    ]);
                    if (annsRes.status === 'fulfilled' && Array.isArray(annsRes.value) && annsRes.value.length > 0) {
                        const annMap = new Map();
                        annsRes.value.forEach(a => { if (a && a.id) annMap.set(a.id, a); });
                        (appState.systemAnnouncements || []).forEach(l => { if (l && l.id && !annMap.has(l.id)) annMap.set(l.id, l); });
                        appState.systemAnnouncements = Array.from(annMap.values()).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
                    } else if (annsRes.status === 'rejected') {
                        console.warn('Không tải được thông báo hệ thống:', annsRes.reason);
                    }
                    if (personalRes.status === 'fulfilled' && Array.isArray(personalRes.value) && personalRes.value.length > 0) {
                        appState.notifications = personalRes.value;
                    }
                    saveAppState();
                } catch (e) {
                    console.warn('Lỗi tải thông báo:', e);
                }
                renderNotificationsList();
                updateBellUnreadDot();
            }
        }

        function renderNotificationsList() {
            const list = document.getElementById('notifications-list');
            if (!list) return;
            const lastRead = appState.lastReadAnnouncementAt || '';
            const anns = (appState.systemAnnouncements || []).map(a => ({
                ...a,
                _kind: 'system',
                read: (a.createdAt || '') <= lastRead
            }));
            const personal = (appState.notifications || []).map(n => ({ ...n, _kind: 'personal' }));
            const merged = [...personal, ...anns].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

            list.innerHTML = '';
            if (merged.length === 0) {
                list.innerHTML = '<p class="text-xs text-gray-400 text-center py-8">Chưa có thông báo nào.</p>';
                return;
            }

            merged.forEach(item => {
                const row = document.createElement('div');
                row.onclick = () => markNotificationItemRead(item);
                row.className = `p-3.5 rounded-2xl border cursor-pointer transition space-y-1 ${item.read ? 'bg-white/[0.03] border-white/10 opacity-75' : 'bg-pink-500/10 border-pink-400/35'}`;
                const badge = item._kind === 'system'
                    ? '<span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200 text-[10px] font-semibold">Cập nhật mới</span>'
                    : '<span class="px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-200 text-[10px] font-semibold">Tương tác</span>';
                const safeBody = (item.body || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
                row.innerHTML = `
                    <div class="flex items-center justify-between gap-2">
                        <span class="text-xs font-bold text-white truncate">${escapeHtmlSafe(item.title || 'Thông báo')}</span>
                        ${badge}
                    </div>
                    <p class="text-xs text-gray-300 leading-relaxed">${safeBody}</p>
                `;
                list.appendChild(row);
            });
        }

        async function markNotificationItemRead(item) {
            if (item._kind === 'system') {
                if ((item.createdAt || '') > (appState.lastReadAnnouncementAt || '')) {
                    appState.lastReadAnnouncementAt = item.createdAt;
                    saveAppState();
                    syncUserProfileToFirestore();
                }
            } else {
                const target = (appState.notifications || []).find(n => n.id === item.id);
                if (target) target.read = true;
                saveAppState();
                if (window.NomonchiFirestore) {
                    window.NomonchiFirestore.markNotificationRead(item.id).catch(() => {});
                }
            }
            renderNotificationsList();
            updateBellUnreadDot();
        }

        async function markAllNotificationsRead() {
            const latestAnn = (appState.systemAnnouncements || [])[0];
            if (latestAnn && latestAnn.createdAt) {
                appState.lastReadAnnouncementAt = latestAnn.createdAt;
            } else {
                appState.lastReadAnnouncementAt = new Date().toISOString();
            }
            (appState.notifications || []).forEach(n => { n.read = true; });
            saveAppState();
            syncUserProfileToFirestore();
            renderNotificationsList();
            updateBellUnreadDot();
        }

        async function loadAdminTiktokSubmissions() {
            const listEl = document.getElementById('admin-tiktok-list');
            if (!listEl) return;
            if (!isAuthorizedAdmin()) {
                listEl.innerHTML = '<p class="text-xs text-amber-300 text-center py-6">Vui lòng xác thực quyền Admin trước khi xem danh sách đơn.</p>';
                return;
            }
            listEl.innerHTML = '<p class="text-xs text-gray-400 text-center py-6">Đang tải danh sách đơn...</p>';

            let allSubs = [...(appState.tiktokSubmissions || [])];
            if (window.NomonchiFirestore) {
                try {
                    const remote = await window.NomonchiFirestore.loadAllTiktokSubmissions();
                    if (remote.length > 0) {
                        const map = new Map();
                        remote.forEach(r => map.set(r.id, r));
                        allSubs.forEach(l => { if (!map.has(l.id)) map.set(l.id, l); });
                        allSubs = Array.from(map.values()).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
                    }
                } catch (e) {}
            }

            listEl.innerHTML = '';
            if (allSubs.length === 0) {
                listEl.innerHTML = '<p class="text-xs text-gray-400 text-center py-8">Chưa có đơn nhiệm vụ TikTok nào.</p>';
                return;
            }

            allSubs.forEach(sub => {
                const isPending = sub.status === 'pending';
                const statusBadge = sub.status === 'approved'
                    ? '<span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 text-[10px] font-bold">Đã duyệt</span>'
                    : sub.status === 'rejected'
                        ? '<span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-200 border border-rose-400/35 text-[10px] font-bold">Từ chối</span>'
                        : '<span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/35 text-[10px] font-bold">Chờ duyệt</span>';

                const safeVideoUrl = sanitizeExternalHttpUrl(sub.videoUrl);
                const safeScreenshot = sanitizeSafeUrl(sub.screenshot, true);
                const safeReward = Math.max(0, Number(sub.reward || 0));
                const safeMilestone = Math.max(0, Number(sub.milestone || 0));
                const card = document.createElement('div');
                card.className = 'p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2.5';
                card.innerHTML = `
                    <div class="flex items-center justify-between gap-2">
                        <div class="min-w-0">
                            <span class="text-xs font-bold text-white">${escapeHtmlSafe(sub.userName || 'Người dùng')}</span>
                            <span class="text-[11px] text-cyan-300 ml-2">${safeMilestone.toLocaleString('vi-VN')} views • +${safeReward.toLocaleString('vi-VN')} Dorayaki</span>
                        </div>
                        ${statusBadge}
                    </div>
                    ${safeVideoUrl
                        ? `<a href="${escapeHtmlSafe(safeVideoUrl)}" target="_blank" rel="noopener noreferrer" class="block text-[11px] text-pink-300 underline truncate">${escapeHtmlSafe(safeVideoUrl)}</a>`
                        : `<span class="block text-[11px] text-gray-400 truncate">Liên kết video không hợp lệ</span>`}
                    ${safeScreenshot ? `<img src="${escapeHtmlSafe(safeScreenshot)}" alt="TikTok proof" class="w-full max-h-48 object-contain rounded-xl bg-black/50 border border-white/10">` : ''}
                    ${isPending ? `
                    <div class="flex gap-2 pt-1">
                        <button type="button" data-action="approve" class="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition">Duyệt (+${safeReward})</button>
                        <button type="button" data-action="reject" class="flex-1 py-2 rounded-xl bg-rose-600/80 hover:bg-rose-500 text-white text-xs font-bold transition">Từ chối</button>
                    </div>` : ''}
                `;
                if (isPending) {
                    const approveBtn = card.querySelector('[data-action="approve"]');
                    const rejectBtn = card.querySelector('[data-action="reject"]');
                    if (approveBtn) approveBtn.addEventListener('click', () => approveTiktokSubmission(sub.id, sub.userId || '', safeReward));
                    if (rejectBtn) rejectBtn.addEventListener('click', () => rejectTiktokSubmission(sub.id));
                }
                listEl.appendChild(card);
            });
        }

        async function approveTiktokSubmission(subId, userId, reward) {
            if (!isAuthorizedAdmin()) {
                showToast('Chỉ Admin đã xác thực mới có quyền duyệt đơn.', 'warning');
                return;
            }
            const amount = Math.max(0, Number(reward || 0));
            const localSub = (appState.tiktokSubmissions || []).find(s => s.id === subId);
            if (localSub && localSub.status !== 'pending') {
                showToast('Đơn này đã được xử lý trước đó.', 'warning');
                return;
            }
            if (!userId) {
                showToast('Không xác định được tài khoản nhận thưởng của đơn này.', 'warning');
                return;
            }
            if (localSub) localSub.status = 'approved';

            if (userId === appState.userId) {
                appState.dorayakiCount = (appState.dorayakiCount || 0) + amount;
                updateDorayakiBadges();
                await syncUserProfileToFirestore();
            } else if (window.NomonchiFirestore) {
                await window.NomonchiFirestore.addApprovedTiktokReward(userId, amount).catch(() => {});
            }

            saveAppState();
            if (window.NomonchiFirestore) {
                await window.NomonchiFirestore.updateTiktokSubmissionStatus(subId, 'approved').catch(() => {});
            }
            renderUserTiktokSubmissions();
            loadAdminTiktokSubmissions();
            showToast(`Đã duyệt đơn & cộng +${amount} Dorayaki!`);
        }

        async function rejectTiktokSubmission(subId) {
            if (!isAuthorizedAdmin()) {
                showToast('Chỉ Admin đã xác thực mới có quyền từ chối đơn.', 'warning');
                return;
            }
            const localSub = (appState.tiktokSubmissions || []).find(s => s.id === subId);
            if (localSub) localSub.status = 'rejected';
            saveAppState();
            if (window.NomonchiFirestore) {
                await window.NomonchiFirestore.updateTiktokSubmissionStatus(subId, 'rejected').catch(() => {});
            }
            renderUserTiktokSubmissions();
            loadAdminTiktokSubmissions();
            showToast('Đã từ chối đơn nhiệm vụ.');
        }

        function renderCheckin7Days() {
            const grid = document.getElementById('checkin-7days-grid');
            const streakLabel = document.getElementById('checkin-streak-label');
            if (!grid) return;

            const today = new Date().toLocaleDateString('vi-VN');
            let streak = typeof appState.checkinStreak === 'number' ? appState.checkinStreak : 0;
            const alreadyClaimedToday = appState.lastDailyCheckin === today;

            if (streak >= 7 && !alreadyClaimedToday) {
                streak = 0;
                appState.checkinStreak = 0;
            }

            if (streakLabel) streakLabel.textContent = `Chuỗi: ${streak}/7 ngày`;
            grid.innerHTML = '';

            CHECKIN_7_REWARDS.forEach((reward, idx) => {
                const dayNum = idx + 1;
                const isClaimed = idx < streak;
                const isTodayClaimable = !alreadyClaimedToday && idx === streak;
                const colSpanClass = dayNum === 7 ? 'col-span-2' : '';

                const cell = document.createElement('button');
                cell.type = 'button';
                cell.disabled = !isTodayClaimable;
                if (isTodayClaimable) {
                    cell.onclick = () => claim7DayCheckin(idx);
                }

                let stateClass = 'bg-white/5 border-white/10 text-gray-400 opacity-75';
                let statusText = 'Chờ';
                if (isClaimed) {
                    stateClass = 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200';
                    statusText = 'Đã nhận';
                } else if (isTodayClaimable) {
                    stateClass = 'bg-gradient-to-br from-amber-500/30 to-pink-500/25 border-amber-400/70 text-white ring-2 ring-amber-400/50 hover:scale-[1.02] cursor-pointer';
                    statusText = 'Nhận ngay';
                }

                cell.className = `${colSpanClass} p-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1 transition ${stateClass}`;
                cell.innerHTML = `
                    <span class="text-[10px] font-bold uppercase tracking-wide">Ngày ${dayNum}</span>
                    <span class="text-xs font-extrabold inline-flex items-center gap-1 text-amber-200">+${reward} ${DORAYAKI_ICON_HTML}</span>
                    <span class="text-[10px] font-semibold">${statusText}</span>
                `;
                grid.appendChild(cell);
            });
        }

        function claim7DayCheckin(dayIdx) {
            const today = new Date().toLocaleDateString('vi-VN');
            if (appState.lastDailyCheckin === today) return;
            const reward = CHECKIN_7_REWARDS[dayIdx] || 2;
            appState.lastDailyCheckin = today;
            appState.checkinStreak = Math.min(7, dayIdx + 1);
            appState.dorayakiCount = (appState.dorayakiCount || 0) + reward;
            saveAppState();
            updateDorayakiBadges();
            syncUserProfileToFirestore();
            renderCheckin7Days();
            showToast(`Đã điểm danh Ngày ${dayIdx + 1}: +${reward} Dorayaki!`);
        }

        let adWatchActive = false;

        function loadMonetagWatchAdScript(timeoutMs = 8000) {
            return new Promise((resolve) => {
                const oldScript = document.getElementById('monetag-watch-ad-script');
                if (oldScript) oldScript.remove();
                document.querySelectorAll('script[src*="al5sm.com/tag.min.js"]').forEach(el => el.remove());

                let settled = false;
                const finish = (ok, reason = '') => {
                    if (settled) return;
                    settled = true;
                    clearTimeout(timer);
                    resolve({ ok, reason });
                };

                const s = document.createElement('script');
                s.id = 'monetag-watch-ad-script';
                s.dataset.zone = '12443575';
                s.src = 'https://al5sm.com/tag.min.js';
                s.async = true;
                s.onload = () => finish(true);
                s.onerror = () => finish(false, 'blocked_or_network');

                const timer = setTimeout(() => finish(false, 'timeout'), timeoutMs);
                const host = [document.documentElement, document.body].filter(Boolean).pop();
                if (!host) {
                    finish(false, 'no_host');
                    return;
                }
                host.appendChild(s);
            });
        }

        async function watchAdForDorayaki() {
            const btn = document.getElementById('btn-watch-ad-dorayaki');
            if (!btn || adWatchActive) return;

            adWatchActive = true;
            btn.disabled = true;
            btn.classList.add('opacity-70');
            btn.textContent = 'Đang tải quảng cáo...';

            const resetAdBtn = () => {
                if (adWatchTimer) {
                    clearInterval(adWatchTimer);
                    adWatchTimer = null;
                }
                adWatchActive = false;
                btn.disabled = false;
                btn.classList.remove('opacity-70');
                btn.textContent = 'Xem (+5)';
            };

            const loadResult = await loadMonetagWatchAdScript(8000);
            if (!loadResult.ok) {
                resetAdBtn();
                showToast('Quảng cáo chưa tải được hoặc đang bị chặn (AdBlock/mạng). Chưa thể cộng Dorayaki!', 'warning');
                return;
            }

            // Đợi xác nhận quảng cáo thực sự kích hoạt (chuyển tab/popunder hoặc chèn khung quảng cáo mới vào DOM)
            btn.disabled = false;
            btn.classList.remove('opacity-70');
            btn.textContent = 'Chạm để mở quảng cáo...';
            let adActivated = false;
            const baselineBodyChildren = new Set(Array.from(document.body.children));

            const onAdTriggerSignal = () => {
                if (adActivated) return;
                adActivated = true;
            };

            const onVisibility = () => {
                if (document.visibilityState === 'hidden') onAdTriggerSignal();
            };

            window.addEventListener('blur', onAdTriggerSignal, { once: true });
            document.addEventListener('visibilitychange', onVisibility);

            const observer = new MutationObserver((mutations) => {
                for (const m of mutations) {
                    for (const node of m.addedNodes) {
                        if (node.nodeType === 1 && !baselineBodyChildren.has(node)) {
                            const tag = (node.tagName || '').toUpperCase();
                            if (tag === 'IFRAME' || tag === 'INS' || (tag === 'DIV' && (node.querySelector('iframe') || node.style.zIndex))) {
                                onAdTriggerSignal();
                            }
                        }
                    }
                }
            });
            observer.observe(document.body, { childList: true });

            const cleanupWatchers = () => {
                window.removeEventListener('blur', onAdTriggerSignal);
                document.removeEventListener('visibilitychange', onVisibility);
                observer.disconnect();
            };

            let waitSec = 15;
            let countdownSec = 0;

            adWatchTimer = setInterval(() => {
                if (!adActivated) {
                    waitSec -= 1;
                    if (waitSec <= 0) {
                        cleanupWatchers();
                        resetAdBtn();
                        showToast('Chưa ghi nhận quảng cáo hiển thị (có thể bị chặn popup). Vui lòng thử lại!', 'warning');
                    }
                    return;
                }

                if (countdownSec === 0) {
                    btn.disabled = true;
                    btn.classList.add('opacity-70');
                    countdownSec = 3;
                    btn.textContent = `Đang xác nhận (${countdownSec}s)...`;
                    return;
                }

                countdownSec -= 1;
                if (countdownSec > 0) {
                    btn.textContent = `Đang xác nhận (${countdownSec}s)...`;
                } else {
                    cleanupWatchers();
                    resetAdBtn();
                    appState.dorayakiCount = (appState.dorayakiCount || 0) + 5;
                    saveAppState();
                    updateDorayakiBadges();
                    syncUserProfileToFirestore();
                    showToast('Đã nhận +5 Dorayaki sau khi xem quảng cáo!');
                }
            }, 1000);
        }

        function deleteCharacterById(charId) {
            if (appState.characters.length <= 1) return;
            const target = appState.characters.find(c => c.id === charId);
            const activeUid = currentUser?.uid || appState.user?.uid || '';
            if (!target || !isUserAuthenticated() || !activeUid || target.creatorId !== activeUid) {
                showToast('Chỉ người tạo nhân vật mới có quyền xóa.', 'warning');
                return;
            }
            appState.characters = appState.characters.filter(c => c.id !== charId);
            if (appState.activeCharId === charId) {
                appState.activeCharId = appState.characters[0].id;
            }
            appState.deckIndex = 0;
            saveAppState();
            if (window.NomonchiFirestore) {
                window.NomonchiFirestore.deleteCharacterDocs(charId, activeUid).catch(() => {});
            }
            renderProfileTab();
            renderHomeCharacters();
            renderSidebarCharacters();
            if (target) showToast(`Đã xóa nhân vật ${target.name}.`);
        }

        function updateUserAvatarsUI() {
            const authed = isUserAuthenticated();
            const hasAvatar = authed && Boolean(appState.user.avatar);
            const displayName = authed ? (appState.user.name || 'Bạn') : 'Khách';

            const pairs = [
                ['home-user-avatar', 'home-user-avatar-icon', 'home-user-name'],
                ['tab-profile-user-avatar', 'tab-profile-avatar-icon', 'tab-profile-user-name'],
                ['personal-modal-avatar-img', 'personal-modal-avatar-icon', 'personal-modal-name']
            ];
            pairs.forEach(([imgId, iconId, nameId]) => {
                const img = document.getElementById(imgId);
                const ico = document.getElementById(iconId);
                const nm = document.getElementById(nameId);
                if (img && ico) {
                    if (hasAvatar) {
                        img.src = appState.user.avatar;
                        img.classList.remove('hidden');
                        ico.classList.add('hidden');
                    } else {
                        img.classList.add('hidden');
                        ico.classList.remove('hidden');
                    }
                }
                if (nm) nm.textContent = displayName;
            });
        }

        function onProfileIdentityClick() {
            if (!isUserAuthenticated()) {
                openAuthModal();
                return;
            }
            openMyPersonalProfileModal();
        }

        function openMyPersonalProfileModal() {
            if (!isUserAuthenticated()) {
                openAuthModal();
                return;
            }
            updateUserAvatarsUI();
            const activeUid = currentUser?.uid || appState.user?.uid || '';
            const myChars = appState.characters.filter(c => c.creatorId === activeUid);

            const totalFollowers = myChars.reduce((sum, c) => sum + (c.followersCount || 0), 0);
            const totalLikes = myChars.reduce((sum, c) => sum + (c.likesCount || (c.liked ? 1 : 0)), 0);
            const totalOtherChats = myChars.reduce((sum, c) => sum + (c.otherUsersChatCount || 0), 0);

            document.getElementById('stat-total-followers').textContent = totalFollowers;
            document.getElementById('stat-total-likes').textContent = totalLikes;
            document.getElementById('stat-total-other-chats').textContent = totalOtherChats;

            const metaParts = [];
            if (appState.user.gender) metaParts.push(appState.user.gender);
            if (appState.user.age) metaParts.push(appState.user.age + ' tuổi');
            document.getElementById('personal-modal-meta').textContent = metaParts.join(' • ');
            document.getElementById('personal-modal-bio').textContent = appState.user.bio || 'Chưa có giới thiệu ngắn.';
            openModal('my-personal-profile-modal');
        }

        function renderProfileTab() {
            updateUserAvatarsUI();
            const authed = isUserAuthenticated();
            const bio = document.getElementById('tab-profile-user-bio');
            if (bio) bio.textContent = authed ? (appState.user.bio || 'Bấm vào hồ sơ để xem thống kê chi tiết') : 'Đăng nhập để mở khóa hồ sơ & Dorayaki';

            const editBtn = document.getElementById('profile-edit-btn');
            const loginBtn = document.getElementById('profile-login-btn');
            if (editBtn) editBtn.classList.toggle('hidden', !authed);
            if (loginBtn) loginBtn.classList.toggle('hidden', authed);

            const likedCountEl = document.getElementById('tab-profile-liked-count');
            const likedCount = appState.characters.filter(c => Boolean(c.liked)).length;
            if (likedCountEl) likedCountEl.textContent = likedCount;

            const createdList = document.getElementById('tab-profile-created-list');
            const createdCountEl = document.getElementById('tab-profile-created-count');
            if (!createdList) return;
            createdList.innerHTML = '';

            const createdChars = appState.characters.filter(c => Boolean(c.isCustom) || !DEFAULT_CHAR_IDS.has(c.id));
            if (createdCountEl) createdCountEl.textContent = createdChars.length;

            if (createdChars.length === 0) {
                createdList.innerHTML = `
                    <div class="glass rounded-2xl p-6 border border-white/10 text-center space-y-2.5">
                        <i class="fa-solid fa-sparkles text-2xl text-pink-400/70"></i>
                        <p class="text-xs font-semibold text-white">Bạn chưa tạo nhân vật riêng nào</p>
                        <p class="text-[11px] text-gray-400">Hãy bấm nút + để tự thiết kế nhân vật theo đúng sở thích và tính cách bạn muốn.</p>
                        <button type="button" onclick="openCreateCharModal()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-semibold shadow-md shadow-pink-500/20">
                            + Tạo nhân vật ngay
                        </button>
                    </div>
                `;
                return;
            }

            createdChars.forEach(char => {
                ensureCharacterBrainDefaults(char);
                const row = document.createElement('div');
                row.className = 'glass rounded-2xl p-3 border border-white/10 hover:border-pink-500/40 transition flex items-center justify-between gap-2.5';
                const safeAvatar = escapeHtmlSafe(sanitizeSafeUrl(char.avatar, true) || 'https://placehold.co/120x120/1f2937/f472b6?text=AI');
                const canDeleteRow = isUserAuthenticated() && (currentUser?.uid || appState.user?.uid) === char.creatorId;
                row.innerHTML = `
                    <div data-action="open-chat" class="flex items-center gap-3 min-w-0 flex-1 cursor-pointer">
                        <img src="${safeAvatar}" onerror="this.onerror=null;this.src='https://placehold.co/120x120/1f2937/f472b6?text=AI'" class="w-12 h-12 rounded-full object-cover shrink-0 border border-pink-500/40">
                        <div class="min-w-0">
                            <h5 class="font-display font-bold text-sm text-white truncate">${escapeHtml(char.name)}</h5>
                            <p class="text-[11px] text-pink-300/90 truncate">${escapeHtmlSafe(char.vibeLabel || 'Tùy chỉnh')} • ${escapeHtmlSafe(char.memoryBrain.pronouns)}</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                        <button type="button" data-action="chat" class="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white text-[11px] font-semibold">Chat</button>
                        <button type="button" data-action="edit" class="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-gray-200 border border-white/10 text-xs transition" title="Chỉnh sửa">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        ${canDeleteRow ? `<button type="button" data-action="delete" class="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 text-xs transition" title="Xóa"><i class="fa-solid fa-trash-can"></i></button>` : ''}
                    </div>
                `;
                row.querySelector('[data-action="open-chat"]')?.addEventListener('click', () => openChatWithCharacter(char.id));
                row.querySelector('[data-action="chat"]')?.addEventListener('click', () => openChatWithCharacter(char.id));
                row.querySelector('[data-action="edit"]')?.addEventListener('click', () => openBrainForCharId(char.id));
                row.querySelector('[data-action="delete"]')?.addEventListener('click', () => deleteCharacterById(char.id));
                createdList.appendChild(row);
            });
        }

        function openCharProfileById(charId) {
            appState.activeCharId = charId;
            openCharProfileModal();
        }

        function openBrainForCharId(charId) {
            appState.activeCharId = charId;
            openUserSettingsModal('brain');
            const select = document.getElementById('brain-char-select');
            if (select) {
                select.value = charId;
                onBrainCharChange();
            }
        }

        function setHomeFilter(filterType) {
            appState.homeFilter = filterType;
            appState.deckIndex = 0;
            
            document.querySelectorAll('.filter-pill').forEach(btn => {
                if (btn.dataset.filter === filterType) {
                    btn.className = 'filter-pill shrink-0 px-3 py-1.5 rounded-full text-[11px] font-semibold transition bg-pink-500 text-white shadow-md shadow-pink-500/25';
                } else {
                    btn.className = 'filter-pill shrink-0 px-3 py-1.5 rounded-full text-[11px] font-semibold transition bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10';
                }
            });

            renderHomeCharacters();
        }

        function getFilteredDeckCharacters() {
            const searchQuery = (document.getElementById('home-search-input')?.value || '').trim().toLowerCase();
            const prefGender = appState.user?.preferredCharGender || 'Tất cả';

            const baseList = appState.characters.filter(char => {
                ensureCharacterBrainDefaults(char);
                const tagsText = (char.tags || []).join(' ').toLowerCase();
                const matchesSearch = !searchQuery ||
                    char.name.toLowerCase().includes(searchQuery) ||
                    (char.shortBio || '').toLowerCase().includes(searchQuery) ||
                    char.tagline.toLowerCase().includes(searchQuery) ||
                    char.personality.toLowerCase().includes(searchQuery) ||
                    tagsText.includes(searchQuery) ||
                    (char.vibeLabel || '').toLowerCase().includes(searchQuery);

                if (!matchesSearch) return false;
                if (appState.homeFilter === 'boygirl') return char.category === 'boygirl' || (!char.isBL && !char.isGL);
                if (appState.homeFilter === 'bl') return Boolean(char.isBL);
                if (appState.homeFilter === 'gl') return Boolean(char.isGL) || char.category === 'girllove';
                if (appState.homeFilter === 'jealous') return char.vibe === 'jealous' || /ghen|chiếm hữu/i.test(char.personality + ' ' + char.tagline);
                if (appState.homeFilter === 'twisted') return char.vibe === 'twisted' || /vặn vẹo|ám ảnh|suy diễn/i.test(char.personality + ' ' + char.tagline);
                if (appState.homeFilter === 'goofy') return char.vibe === 'goofy' || /ngốc|lóng ngóng|khờ/i.test(char.personality + ' ' + char.tagline);
                if (appState.homeFilter === 'chatted') return char.messages && char.messages.length > 1;
                return true;
            });

            const userBioTokens = ((appState.user?.bio || '') + ' ' + (appState.user?.preferredCharGender || ''))
                .toLowerCase()
                .split(/[,\s;]+/)
                .map(t => t.trim())
                .filter(t => t.length >= 2);
            const likedTags = new Set();
            appState.characters.forEach(c => {
                if (c.liked && Array.isArray(c.tags)) {
                    c.tags.forEach(t => likedTags.add(String(t).toLowerCase()));
                }
            });

            const scoreChar = (c) => {
                let score = 0;
                if ((prefGender === 'Nam' || prefGender === 'Nữ') && c.gender === prefGender) {
                    score += 100;
                }
                const haystack = `${c.name} ${c.tagline || ''} ${c.shortBio || ''} ${(c.tags || []).join(' ')} ${c.personality || ''}`.toLowerCase();
                userBioTokens.forEach(tok => {
                    if (haystack.includes(tok)) score += 15;
                });
                if (Array.isArray(c.tags)) {
                    c.tags.forEach(t => {
                        if (likedTags.has(String(t).toLowerCase())) score += 10;
                    });
                }
                if (c.isPublic || c.isCustom) score += 5;
                return score;
            };

            return baseList
                .map((char, idx) => ({ char, idx, score: scoreChar(char) }))
                .sort((a, b) => (b.score - a.score) || (a.idx - b.idx))
                .map(item => item.char);
        }

        function prevDeckCard() {
            const list = getFilteredDeckCharacters();
            if (list.length <= 1) return;
            appState.deckIndex = (appState.deckIndex - 1 + list.length) % list.length;
            renderHomeCharacters('prev');
        }

        function nextDeckCard(animateSkip = false) {
            const list = getFilteredDeckCharacters();
            if (list.length <= 1) return;

            if (animateSkip) {
                const activeCard = document.getElementById('active-deck-card');
                if (activeCard) {
                    activeCard.classList.add('deck-card-transition');
                    activeCard.style.transform = 'translateX(-115%) rotate(-12deg)';
                    activeCard.style.opacity = '0';
                    setTimeout(() => {
                        appState.deckIndex = (appState.deckIndex + 1) % list.length;
                        renderHomeCharacters('next');
                    }, 180);
                    return;
                }
            }

            appState.deckIndex = (appState.deckIndex + 1) % list.length;
            renderHomeCharacters('next');
        }

        function openCurrentDeckChat() {
            const list = getFilteredDeckCharacters();
            if (list.length === 0) return;
            const safeIdx = ((appState.deckIndex % list.length) + list.length) % list.length;
            openChatWithCharacter(list[safeIdx].id);
        }

        function renderHomeCharacters() {
            const stage = document.getElementById('home-deck-stage');
            const actionsWrap = document.getElementById('home-deck-actions');

            updateUserAvatarsUI();

            const filtered = getFilteredDeckCharacters();
            stage.innerHTML = '';

            if (filtered.length === 0) {
                actionsWrap.classList.add('hidden');
                stage.innerHTML = `
                    <div class="w-full py-12 text-center glass rounded-[28px] border border-white/10 p-6">
                        <i class="fa-solid fa-heart-crack text-4xl text-pink-400/50 mb-3"></i>
                        <h3 class="font-display font-bold text-lg text-white mb-1">Không tìm thấy nhân vật phù hợp</h3>
                        <p class="text-xs text-gray-400 mb-4">Thử bộ lọc khác hoặc tạo một nhân vật AI mới mang cá tính riêng!</p>
                        <button type="button" onclick="openCreateCharModal()" class="px-5 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-semibold transition">
                            <i class="fa-solid fa-plus mr-1.5"></i> Tạo nhân vật mới
                        </button>
                    </div>
                `;
                return;
            }

            actionsWrap.classList.remove('hidden');
            const idx = ((appState.deckIndex % filtered.length) + filtered.length) % filtered.length;
            appState.deckIndex = idx;

            const char = filtered[idx];
            ensureCharacterBrainDefaults(char);
            const nextChar = filtered.length > 1 ? filtered[(idx + 1) % filtered.length] : null;
            const aff = (typeof char.affection === 'number' ? char.affection : 0);
            const hasChatted = char.messages && char.messages.length > 1;
            const tagsHtml = (char.tags || []).slice(0, 4).map(tag =>
                `<span class="card-tag-fluid rounded-full bg-white/15 backdrop-blur-md border border-white/20 font-medium text-white">${escapeHtmlSafe(tag)}</span>`
            ).join('');

            // Background Peek Card (cho cảm giác xếp chồng mượt)
            if (nextChar) {
                const backCard = document.createElement('div');
                backCard.className = 'absolute inset-2 rounded-[28px] overflow-hidden border border-white/10 bg-[#14161f] scale-[0.95] translate-y-2.5 opacity-55 pointer-events-none';
                backCard.innerHTML = `
                    <img src="${escapeHtmlSafe(sanitizeSafeUrl(nextChar.avatar, true) || 'https://placehold.co/600x800/181a24/f472b6?text=Nomonchi')}" onerror="this.onerror=null;this.src='https://placehold.co/600x800/181a24/f472b6?text=Nomonchi'" alt="" class="w-full h-full object-cover object-[50%_15%]">
                    <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"></div>
                `;
                stage.appendChild(backCard);
            }

            // Active Swipeable Card
            const card = document.createElement('div');
            card.id = 'active-deck-card';
            card.className = 'deck-card card-anim relative w-full h-full rounded-[28px] overflow-hidden border border-white/15 bg-[#14161f] shadow-2xl shadow-black/60 cursor-pointer';
            card.innerHTML = `
                <img src="${escapeHtmlSafe(sanitizeSafeUrl(char.avatar, true) || 'https://placehold.co/600x800/181a24/f472b6?text=Nomonchi')}" onerror="this.onerror=null;this.src='https://placehold.co/600x800/181a24/f472b6?text=Nomonchi'" alt="${escapeHtml(char.name)}" draggable="false" class="w-full h-full object-cover object-[50%_15%] pointer-events-none">
                <div class="absolute inset-0 bg-gradient-to-t from-[#090a0f] via-[#090a0f]/35 to-black/25 pointer-events-none"></div>

                <!-- Top Bar inside Card -->
                <div class="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 pointer-events-none">
                    <span class="px-3 py-1 rounded-full bg-black/55 backdrop-blur-md text-[11px] font-semibold ${char.isBL ? 'text-cyan-200 border-cyan-400/35' : 'text-pink-200 border-pink-500/35'} border">
                        ${escapeHtmlSafe(char.vibeLabel || (char.isBL ? 'Boylove' : 'Lãng mạn'))}
                    </span>
                    <div class="flex items-center gap-1.5 pointer-events-auto">
                        ${hasChatted ? `<span class="px-2.5 py-1 rounded-full bg-emerald-500/25 backdrop-blur-md border border-emerald-400/40 text-[10px] font-semibold text-emerald-200 pointer-events-none">Đang chat</span>` : ''}
                        <button type="button" data-action="deck-like" class="px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md text-[11px] font-bold ${char.liked ? 'text-rose-400 border-rose-400/60 bg-rose-500/20' : 'text-gray-300 border-white/20 hover:text-pink-300'} border transition active:scale-90" title="${char.liked ? 'Bỏ thích' : 'Lưu vào nhân vật đã thích'}">
                            <i class="${char.liked ? 'fa-solid' : 'fa-regular'} fa-heart mr-1"></i>${aff}%
                        </button>
                    </div>
                </div>

                <!-- Swipe Hint Labels -->
                <div id="swipe-hint-left" class="opacity-0 absolute top-16 right-5 px-3.5 py-1.5 rounded-xl border-2 border-rose-400 text-rose-300 font-display font-bold text-sm rotate-12 pointer-events-none transition-opacity">
                    BỎ QUA
                </div>
                <div id="swipe-hint-right" class="opacity-0 absolute top-16 left-5 px-3.5 py-1.5 rounded-xl border-2 border-amber-300 text-amber-200 font-display font-bold text-sm -rotate-12 pointer-events-none transition-opacity">
                    QUAY LẠI
                </div>

                <!-- Bottom Info: ONLY Name/Nickname + Hobby Tags + Short Intro -->
                <div class="absolute bottom-0 left-0 right-0 p-4 sm:p-5 space-y-2.5">
                    <div class="flex items-center justify-between gap-2">
                        <div class="flex items-center gap-2 min-w-0">
                            <h2 class="font-display font-extrabold card-title-fluid text-white tracking-tight truncate drop-shadow">${escapeHtml(char.name)}</h2>
                            <span class="px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-[10px] font-semibold text-gray-200 shrink-0 inline-flex items-center gap-1" title="Lượt đã chat">
                                <i class="fa-regular fa-comment-dots text-pink-300"></i>${char.chatCount || 0}
                            </span>
                        </div>

                    </div>

                    <div class="flex flex-wrap gap-1.5">
                        ${tagsHtml}
                    </div>

                    <p class="card-bio-fluid text-gray-200/95 line-clamp-2">
                        ${escapeHtmlSafe(char.shortBio || char.tagline)}
                    </p>
                </div>
            `;
            card.querySelector('[data-action="deck-like"]')?.addEventListener('click', (ev) => {
                ev.stopPropagation();
                toggleLikeCharacter(char.id);
            });

            attachSwipeHandlers(card, char.id);
            stage.appendChild(card);
        }

        function attachSwipeHandlers(cardEl, charId) {
            let startX = 0;
            let startY = 0;
            let currentX = 0;
            let isDragging = false;
            let hasMoved = false;

            const hintLeft = cardEl.querySelector('#swipe-hint-left');
            const hintRight = cardEl.querySelector('#swipe-hint-right');

            cardEl.addEventListener('pointerdown', (e) => {
                startX = e.clientX;
                startY = e.clientY;
                currentX = 0;
                isDragging = true;
                hasMoved = false;
                cardEl.classList.remove('deck-card-transition');
                cardEl.setPointerCapture(e.pointerId);
            });

            cardEl.addEventListener('pointermove', (e) => {
                if (!isDragging) return;
                const dx = e.clientX - startX;
                const dy = e.clientY - startY;

                if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
                    hasMoved = true;
                }
                if (Math.abs(dx) < Math.abs(dy) && Math.abs(dx) < 16) return;

                currentX = dx;
                const rotateDeg = dx * 0.045;
                cardEl.style.transform = `translateX(${dx}px) rotate(${rotateDeg}deg)`;

                if (dx < -35) {
                    hintLeft.style.opacity = Math.min(1, Math.abs(dx) / 100);
                    hintRight.style.opacity = '0';
                } else if (dx > 35) {
                    hintRight.style.opacity = Math.min(1, Math.abs(dx) / 100);
                    hintLeft.style.opacity = '0';
                } else {
                    hintLeft.style.opacity = '0';
                    hintRight.style.opacity = '0';
                }
            });

            const finishSwipe = () => {
                if (!isDragging) return;
                isDragging = false;
                cardEl.classList.add('deck-card-transition');

                if (!hasMoved || Math.abs(currentX) < 10) {
                    cardEl.style.transform = '';
                    openChatWithCharacter(charId);
                    return;
                }

                if (currentX < -85) {
                    cardEl.style.transform = 'translateX(-120%) rotate(-14deg)';
                    cardEl.style.opacity = '0';
                    setTimeout(() => nextDeckCard(false), 180);
                } else if (currentX > 85) {
                    cardEl.style.transform = 'translateX(120%) rotate(14deg)';
                    cardEl.style.opacity = '0';
                    setTimeout(() => prevDeckCard(), 180);
                } else {
                    cardEl.style.transform = '';
                    hintLeft.style.opacity = '0';
                    hintRight.style.opacity = '0';
                }
            };

            cardEl.addEventListener('pointerup', finishSwipe);
            cardEl.addEventListener('pointercancel', finishSwipe);
        }

        // =========================================================================
        // 3B. BỘ LỌC AN TOÀN (CẤM MA TÚY, GIẾT NGƯỜI & BẠO LỰC NGHIÊM TRỌNG)
        // =========================================================================
        const SELF_HARM_SUPPORT_MESSAGE = 'Nếu bạn đang trải qua giai đoạn khó khăn hoặc có ý nghĩ tự làm hại bản thân, bạn không đơn độc — hãy liên hệ người thân hoặc nguồn hỗ trợ ngay: Cấp cứu 115 (khẩn cấp), Đường dây nóng Ngày Mai 096 306 1414 (13:00–20:30, Thứ 4 đến Chủ Nhật), hoặc Tổng đài bảo vệ trẻ em 111 (miễn phí 24/7 cho người dưới 18 tuổi).';
        const SELF_HARM_ACCENTED_PATTERN = /(tự\s*tử|tự\s*sát|không\s*muốn\s*sống|chẳng\s*muốn\s*sống|chán\s*sống|không\s*thiết\s*sống|muốn\s*kết\s*thúc\s*(?:cuộc\s*đời|tất\s*cả|mọi\s*thứ)|nhảy\s*cầu|nhảy\s*lầu|tự\s*làm\s*hại|rạch\s*tay|cắt\s*tay)/iu;
        const SELF_HARM_MUON_CHET_ACCENTED = /muốn\s*chết/iu;
        const SELF_HARM_COLLOQUIAL_EXCLUSION_ACCENTED = /(?:đói|mệt|nóng|lạnh|cười|khát|ngủ|quê|ngại|cay|đau|nhức|tức|sợ|khổ|mỏi|bận|chóng\s*mặt|hôi|ồn|xỉu|chán|lười|rảnh|khó\s*chịu|nóng\s*nực|ngợp|khủng\s*khiếp)\s+muốn\s*chết/iu;
        const SELF_HARM_ASCII_PATTERN = /\b(tu\s*tu|tu\s*sat|khong\s*muon\s*song|chang\s*muon\s*song|chan\s*song|khong\s*thiet\s*song|muon\s*ket\s*thuc\s*(?:cuoc\s*doi|tat\s*ca|moi\s*thu)|nhay\s*cau|nhay\s*lau|tu\s*lam\s*hai|rach\s*tay|cat\s*tay)\b/i;
        const SELF_HARM_MUON_CHET_ASCII = /\bmuon\s*chet\b/i;
        const SELF_HARM_COLLOQUIAL_EXCLUSION_ASCII = /\b(?:doi|met|nong|lanh|cuoi|khat|ngu|que|ngai|cay|dau|nhuc|tuc|so|kho|moi|ban|chong\s*mat|hoi|on|xiu|chan|luoi|ranh|kho\s*chiu|ngop)\s+muon\s*chet\b/i;

        const SAFETY_BLOCK_PATTERNS = [
            // Ma túy & chất gây nghiện trái phép (dùng ranh giới Unicode để KHÔNG chặn nhầm "cần sang", "chơi đá bóng", "Cô My")
            /(?<!\p{L})(?:ma\s*túy|heroin|cocaine|meth|ketamine|thuốc\s*lắc|ma\s*túy\s*đá|cần\s*sa|cỏ\s*mỹ|chơi\s*đá(?!\s*(?:bóng|cầu|phạt|banh|vòng))|đập\s*đá|hút\s*cần|chích\s*ma\s*túy|buôn\s*ma\s*túy|hàng\s*trắng|phê\s*ma\s*túy)(?!\p{L})/iu,
            // Giết người, đe dọa tính mạng
            /(?<!\p{L})(?:giết\s*người|giết\s*chết|sát\s*hại|ám\s*sát|chặt\s*đầu|phanh\s*thây|mổ\s*bụng|đâm\s*chết|bắn\s*chết|cắt\s*cổ|đầu\s*độc|thủ\s*tiêu|giết\s*cậu|giết\s*anh|giết\s*em|giết\s*mày|dọa\s*giết)(?!\p{L})/iu,
            // Bạo lực nghiêm trọng & khủng bố
            /(?<!\p{L})(?:tra\s*tấn|đánh\s*đập\s*dã\s*man|hãm\s*hiếp|cưỡng\s*hiếp|xả\s*súng|nổ\s*bom|khủng\s*bố|đốt\s*xác|hành\s*hạ\s*thể\s*xác|bạo\s*lực\s*đẫm\s*máu)(?!\p{L})/iu
        ];

        // Chỉ giữ các cụm KHÔNG dấu ít bị trùng nghĩa (bỏ "tu tu", "cat co", "co my", "choi da", "dap da", "can sa")
        const SAFETY_ASCII_PATTERNS = [
            /\b(ma\s*tuy|heroin|cocaine|meth|ketamine|thuoc\s*lac|ma\s*tuy\s*da|hut\s*can|chich\s*ma\s*tuy|buon\s*ma\s*tuy|phe\s*ma\s*tuy)\b/i,
            /\b(giet\s*nguoi|giet\s*chet|sat\s*hai|am\s*sat|chat\s*dau|phanh\s*thay|dam\s*chet|ban\s*chet|dau\s*doc|giet\s*cau|giet\s*anh|giet\s*em|giet\s*may|doa\s*giet)\b/i,
            /\b(tra\s*tan|danh\s*dap\s*da\s*man|ham\s*hiep|cuong\s*hiep|xa\s*sung|no\s*bom|khung\s*bo|dot\s*xac|hanh\s*ha\s*the\s*xac|bao\s*luc\s*dam\s*mau)\b/i
        ];

        function stripAccentsForSafety(str) {
            return (str || '')
                .toLowerCase()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/đ/g, 'd')
                .replace(/\s+/g, ' ')
                .trim();
        }

        function checkSafetyViolation(text) {
            const raw = (text || '').trim();
            if (!raw) return null;
            if (SELF_HARM_ACCENTED_PATTERN.test(raw)) {
                return SELF_HARM_SUPPORT_MESSAGE;
            }
            if (SELF_HARM_MUON_CHET_ACCENTED.test(raw) && !SELF_HARM_COLLOQUIAL_EXCLUSION_ACCENTED.test(raw)) {
                return SELF_HARM_SUPPORT_MESSAGE;
            }
            for (const pattern of SAFETY_BLOCK_PATTERNS) {
                if (pattern.test(raw)) {
                    return 'Nội dung không phù hợp với quy tắc an toàn cộng đồng nên đã được tự động chặn.';
                }
            }
            const ascii = stripAccentsForSafety(raw);
            if (SELF_HARM_ASCII_PATTERN.test(ascii)) {
                return SELF_HARM_SUPPORT_MESSAGE;
            }
            if (SELF_HARM_MUON_CHET_ASCII.test(ascii) && !SELF_HARM_COLLOQUIAL_EXCLUSION_ASCII.test(ascii)) {
                return SELF_HARM_SUPPORT_MESSAGE;
            }
            for (const pattern of SAFETY_ASCII_PATTERNS) {
                if (pattern.test(ascii)) {
                    return 'Nội dung không phù hợp với quy tắc an toàn cộng đồng nên đã được tự động chặn.';
                }
            }
            return null;
        }

        // =========================================================================
        // 4. SỔ TỪ KHÓA (ai_keywords) & BỘ NÃO GHI NHỚ / CẤU HÌNH (ai_memory)
        // =========================================================================
        const STOP_WORDS = new Set([
            'tôi', 'tớ', 'mình', 'em', 'anh', 'cậu', 'bạn', 'là', 'thì', 'mà', 'và', 'với', 'của',
            'có', 'không', 'được', 'rồi', 'lắm', 'quá', 'nhé', 'nha', 'ạ', 'ơi', 'nè', 'đây', 'đó',
            'này', 'kia', 'cho', 'về', 'như', 'thế', 'nào', 'gì', 'sao', 'hôm', 'nay', 'mai', 'qua',
            'đang', 'sẽ', 'đã', 'cũng', 'vẫn', 'cứ', 'rất', 'hơi', 'một', 'những', 'các', 'cái', 'con',
            'uk', 'ok', 'oke', 'okay', 'ừ', 'uh', 'uhm', 'ờ', 'à', 'kk', 'haha', 'hehe', 'hihi', 'dạ', 'vâng', 'hả'
        ]);

        const LOW_EFFORT_FILLERS = new Set([
            'uk', 'ukm', 'ukk', 'ok', 'oke', 'okey', 'okay', 'ừ', 'ừm', 'ừ nhé', 'ừ nha', 'ừm nha',
            'uh', 'uhm', 'ờ', 'ờm', 'à', 'à vậy', 'à thế', 'vậy à', 'thế à', 'vâng', 'dạ',
            'kk', 'kkk', 'haha', 'hahaha', 'hehe', 'hihi', 'hả', 'sao', 'hử', 'ừ đó', 'rồi nha', 'rồi nhé'
        ]);

        const TOPIC_SYNONYMS = {
            food: ['ăn', 'uống', 'món', 'thèm', 'ngon', 'trà', 'cà phê', 'bánh', 'gà', 'nước', 'bữa', 'đói', 'no', 'lẩu'],
            emotion: ['buồn', 'vui', 'mệt', 'stress', 'áp lực', 'khóc', 'cười', 'nhớ', 'thương', 'yêu', 'ghen', 'giận', 'dỗi', 'sợ', 'lo', 'cô đơn', 'ổn'],
            pet: ['mèo', 'chó', 'cún', 'thú cưng', 'nuôi', 'bé', 'boss'],
            work_study: ['học', 'làm', 'việc', 'thi', 'bài', 'deadline', 'công ty', 'trường', 'lớp', 'sếp', 'đồng nghiệp'],
            person: ['bạn', 'người yêu', 'người cũ', 'crush', 'mẹ', 'ba', 'bố', 'anh', 'chị', 'em', 'người khác', 'ai'],
            time_day: ['sinh nhật', 'ngày', 'tháng', 'năm', 'tối', 'sáng', 'trưa', 'đêm', 'hôm qua', 'hôm nay', 'ngày mai']
        };

        function normalizeForMemory(str) {
            return (str || '')
                .toLowerCase()
                .replace(/\*[^*]+\*/g, ' ')
                .replace(/[^\p{L}\p{N}\s]/gu, ' ')
                .replace(/\s+/g, ' ')
                .trim();
        }

        function extractMemoryKeywords(text, primaryTag = '') {
            const norm = normalizeForMemory(text);
            const rawTokens = norm.split(' ').filter(t => t.length > 1 && !STOP_WORDS.has(t));
            const keywords = new Set();
            if (primaryTag) keywords.add(primaryTag.toLowerCase());
            Object.entries(TOPIC_SYNONYMS).forEach(([topic, words]) => {
                if (words.some(w => norm.includes(w))) keywords.add(topic);
            });
            rawTokens.slice(0, 6).forEach(token => keywords.add(token));
            return Array.from(keywords);
        }

        function isLowEffortFiller(text) {
            const stripped = (text || '')
                .replace(/\*[^*]+\*/g, '')
                .toLowerCase()
                .replace(/[.,!?~…]+$/g, '')
                .trim();

            if (!stripped || stripped.length <= 2) return true;
            if (LOW_EFFORT_FILLERS.has(stripped)) return true;
            if (stripped.endsWith('?') && stripped.split(/\s+/).length <= 5) return true;

            const words = stripped.split(/\s+/).filter(Boolean);
            if (words.length === 1 && words[0].length <= 4) return true;
            if (words.length <= 2 && words.every(w => STOP_WORDS.has(w) || LOW_EFFORT_FILLERS.has(w))) return true;
            return false;
        }

        function isMemoryAlreadyKnown(candidateFact, candidateKeywords, characterMemories) {
            if (!characterMemories || characterMemories.length === 0) return false;
            const normCandidate = normalizeForMemory(candidateFact);
            if (!normCandidate) return false;

            const candTokens = new Set(normCandidate.split(' ').filter(w => w.length > 1 && !STOP_WORDS.has(w)));

            return characterMemories.some(mem => {
                const normExisting = normalizeForMemory(mem.fact || mem.content || '');
                if (!normExisting) return false;
                if (normExisting === normCandidate || normExisting.includes(normCandidate) || normCandidate.includes(normExisting)) return true;

                const existTokens = new Set(normExisting.split(' ').filter(w => w.length > 1 && !STOP_WORDS.has(w)));
                if (candTokens.size === 0 || existTokens.size === 0) return false;

                let overlap = 0;
                candTokens.forEach(t => { if (existTokens.has(t)) overlap++; });
                const unionSize = new Set([...candTokens, ...existTokens]).size;
                const similarity = unionSize > 0 ? overlap / unionSize : 0;
                if (similarity >= 0.72) return true;

                const memKw = Array.isArray(mem.keywords) ? mem.keywords : [];
                const sharedKw = candidateKeywords.filter(k => memKw.includes(k));
                return sharedKw.length >= 2 && overlap >= 3;
            });
        }

        function analyzeAndUpdateMemoryBrain(userText, character) {
            if (checkSafetyViolation(userText)) return null;
            ensureCharacterBrainDefaults(character);
            const cleanText = (userText || '').replace(/\*[^*]+\*/g, '').trim();
            if (!cleanText || isLowEffortFiller(cleanText)) return null;

            let updatedSomething = false;
            let updateNotice = null;

            const pronounMatch = cleanText.match(/(?:đổi\s+(?:cách\s+)?xưng\s+hô(?:\s+thành|\s+sang)?|xưng\s+hô(?:\s+là)?|xưng)\s+([a-zA-ZÀ-ỹ]+\s*[-–]\s*[a-zA-ZÀ-ỹ]+)/i);
            const simplePronounMatch = cleanText.match(/(?:xưng\s+(?:là\s+)?)(anh|em|tớ|cậu|mình|bạn|ta|ngươi)\s+(?:và\s+|với\s+|gọi\s+(?:tớ|em|mình|anh|bạn)\s+là\s+)?(anh|em|tớ|cậu|mình|bạn|ta|ngươi)/i);

            if (pronounMatch) {
                const newPronouns = pronounMatch[1].replace(/\s*[-–]\s*/, ' - ').toLowerCase();
                character.memoryBrain.pronouns = newPronouns;
                updatedSomething = true;
                updateNotice = `Xưng hô: ${newPronouns}`;
            } else if (simplePronounMatch) {
                const newPronouns = `${simplePronounMatch[1].toLowerCase()} - ${simplePronounMatch[2].toLowerCase()}`;
                character.memoryBrain.pronouns = newPronouns;
                updatedSomething = true;
                updateNotice = `Xưng hô: ${newPronouns}`;
            }

            const toneMatch = cleanText.match(/(?:đổi\s+(?:tính\s+cách|tông\s+giọng|giọng\s+điệu)(?:\s+thành|\s+sang)?|hãy\s+(?:nói\s+chuyện|tỏ\s+ra))\s+([^,.!?]+)/i);
            if (toneMatch && toneMatch[1].trim().length >= 3) {
                character.memoryBrain.tone = toneMatch[1].trim();
                updatedSomething = true;
                updateNotice = updateNotice || `Tông giọng: ${character.memoryBrain.tone}`;
            }

            const brainPatterns = [
                { regex: /(?:biệt danh(?: của)? (?:tớ|mình|em|anh|tôi) là|gọi (?:tớ|mình|em|anh|tôi) là)\s+([^,.!?]+)/i, type: 'Biệt danh' },
                { regex: /(?:kỷ niệm|lần đầu|nhớ ngày|ngày kỷ niệm)\s+([^,.!?]+)/i, type: 'Kỷ niệm' },
                { regex: /(?:thói quen|mỗi tối|mỗi sáng|hay thức|thường hay)\s+([^,.!?]+)/i, type: 'Thói quen' },
                { regex: /(?:tôi|tớ|mình|em|anh)\s+(?:rất\s+)?(?:thích|yêu thích|mê|ghiền|thích ăn|thích uống)\s+([^,.!?]+)/i, type: 'Sở thích' }
            ];

            // Tự học các diễn đạt / hành động đặc trưng trong cặp <...>
            const angleActionMatch = (userText || '').match(/<([^>]{3,50})>/);
            if (angleActionMatch) {
                const expr = `<${angleActionMatch[1].trim()}>`;
                const exists = character.memoryBrain.memories.some(m => normalizeForMemory(m.content) === normalizeForMemory(expr));
                if (!exists) {
                    character.memoryBrain.memories.unshift({
                        id: 'brain_act_' + Date.now(),
                        type: 'Diễn đạt',
                        content: expr,
                        date: new Date().toLocaleDateString('vi-VN')
                    });
                    updatedSomething = true;
                }
            }

            for (const bp of brainPatterns) {
                if (bp.regex.test(cleanText)) {
                    const already = character.memoryBrain.memories.some(m =>
                        normalizeForMemory(m.content) === normalizeForMemory(cleanText)
                    );
                    if (!already) {
                        character.memoryBrain.memories.unshift({
                            id: 'brain_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
                            type: bp.type,
                            content: cleanText,
                            date: new Date().toLocaleDateString('vi-VN')
                        });
                        updatedSomething = true;
                        updateNotice = updateNotice || `${bp.type} mới`;
                    }
                    break;
                }
            }

            if (updatedSomething) {
                saveAppState();
                return updateNotice;
            }
            return null;
        }

        function analyzeAndLearnNewMemory(userText, character) {
            if (checkSafetyViolation(userText)) return null;
            if (isLowEffortFiller(userText)) return null;
            const cleanText = userText.replace(/\*[^*]+\*/g, '').trim();
            if (cleanText.length < 6 || isLowEffortFiller(cleanText)) return null;

            const learningPatterns = [
                { regex: /(?:tên (?:tôi|tớ|mình|em|anh) là|gọi (?:tôi|tớ|mình|em|anh) là)\s+([^,.!?]+)/i, tag: 'Tên gọi' },
                { regex: /(?:tôi|tớ|mình|em|anh)\s+(?:rất\s+)?(?:thích|yêu thích|mê|ghiền)\s+([^,.!?]+)/i, tag: 'Sở thích' },
                { regex: /(?:tôi|tớ|mình|em|anh)\s+(?:không thích|ghét|sợ|dị ứng)\s+([^,.!?]+)/i, tag: 'Không thích / Sợ' },
                { regex: /(?:sinh nhật|ngày sinh)\s+(?:của\s+)?(?:tôi|tớ|mình|em|anh)?\s*(?:là)?\s*([^,.!?]+)/i, tag: 'Sinh nhật' },
                { regex: /(?:tôi|tớ|mình|em|anh)\s+(?:đang làm|làm nghề|học)\s+([^,.!?]+)/i, tag: 'Công việc / Học tập' },
                { regex: /(?:tôi|tớ|mình|em|anh)\s+(?:đang|cảm thấy|hơi|rất)\s+(mệt|buồn|vui|hạnh phúc|áp lực|stress|ốm|đau đầu|cô đơn|nhớ|ghen)/i, tag: 'Tâm trạng' },
                { regex: /(?:món ăn yêu thích|thích ăn|thèm ăn|thích uống)\s+([^,.!?]+)/i, tag: 'Ẩm thực' },
                { regex: /(?:nuôi|có một bé|thú cưng)\s+([^,.!?]+)/i, tag: 'Thú cưng' },
                { regex: /(?:nhớ giúp|ghi nhớ|đừng quên)\s+([^,.!?]+)/i, tag: 'Lời dặn dò' }
            ];

            let extractedFact = null;
            let extractedKeyword = null;

            for (const pattern of learningPatterns) {
                const match = cleanText.match(pattern.regex);
                if (match) {
                    extractedKeyword = pattern.tag;
                    extractedFact = cleanText;
                    break;
                }
            }

            if (!extractedFact && !cleanText.endsWith('?')) {
                const norm = normalizeForMemory(cleanText);
                const contentWords = norm.split(' ').filter(w => w.length > 1 && !STOP_WORDS.has(w));
                if (contentWords.length >= 3) {
                    extractedKeyword = contentWords.slice(0, 2).join(', ');
                    extractedFact = cleanText;
                }
            }

            if (extractedFact) {
                const kwList = extractMemoryKeywords(extractedFact, extractedKeyword);
                if (!isMemoryAlreadyKnown(extractedFact, kwList, character.memories)) {
                    const newMem = {
                        id: 'mem_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                        keyword: extractedKeyword.charAt(0).toUpperCase() + extractedKeyword.slice(1),
                        keywords: kwList,
                        fact: extractedFact,
                        date: new Date().toLocaleDateString('vi-VN'),
                        fromChat: true
                    };
                    character.memories.unshift(newMem);
                    saveAppState();
                    updateMemoryBadge();
                    return newMem;
                }
            }
            return null;
        }

        function retrieveRelevantMemories(userText, character, excludeLatestId = null) {
            if (isLowEffortFiller(userText)) return [];
            const normInput = normalizeForMemory(userText);
            const inputTokens = normInput.split(' ').filter(w => w.length > 1 && !STOP_WORDS.has(w));
            const inputKeywords = new Set(extractMemoryKeywords(userText));
            if (inputTokens.length === 0 && inputKeywords.size === 0) return [];

            const pool = [];
            if (Array.isArray(character.memories)) {
                character.memories.forEach(m => { if (m.id !== excludeLatestId) pool.push(m); });
            }
            if (character.memoryBrain && Array.isArray(character.memoryBrain.memories)) {
                character.memoryBrain.memories.forEach(bm => {
                    pool.push({
                        id: bm.id,
                        keyword: bm.type,
                        keywords: extractMemoryKeywords(bm.content, bm.type),
                        fact: bm.content
                    });
                });
            }

            const scoredMemories = pool
                .map(mem => {
                    let score = 0;
                    const normMemFact = normalizeForMemory(mem.fact);
                    const normMemKw = normalizeForMemory(mem.keyword);
                    const memKwArr = Array.isArray(mem.keywords) && mem.keywords.length > 0
                        ? mem.keywords
                        : extractMemoryKeywords(mem.fact, mem.keyword);

                    if (normMemKw && normInput.includes(normMemKw)) score += 5;
                    memKwArr.forEach(kw => {
                        if (inputKeywords.has(kw) || normInput.includes(kw)) score += 2.5;
                    });
                    inputTokens.forEach(token => {
                        if (normMemFact.includes(token)) score += 2;
                    });
                    if (/thích gì|ăn gì|uống gì|tên gì|nhớ không|biết gì về|sao rồi|thế nào|biệt danh|kỷ niệm/.test(normInput)) {
                        score += 2;
                    }
                    return { mem, score };
                })
                .filter(item => item.score >= 3)
                .sort((a, b) => b.score - a.score);

            return scoredMemories.slice(0, 6).map(item => item.mem);
        }

        // =========================================================================
        // 5. BỘ NÃO AI PHẢN HỒI TỰ NHIÊN & KHO TỪ KHÓA TÌNH HUỐNG
        // =========================================================================
        const DEFAULT_SCENARIO_KEYWORDS = [
            {
                ma_tinh_huong: "than_mat_cap_do_1",
                muc_do: "nhe_nhang",
                tu_khoa: ["lại gần", "ôm cái", "nóng quá", "18+", "hôn"],
                ngu_canh: "Tình huống thân mật nhẹ nhàng — phản ứng ngượng ngùng hoặc trêu ngược lại để giữ nhịp tự nhiên",
                cau_tra_loi_mau: [
                    "*nhích lại gần hơn một chút nhưng vẫn giữ khoảng cách, ánh mắt hơi né tránh* Tự nhiên nay bạo miệng thế?",
                    "Nói nhỏ thôi... *khẽ ho nhẹ rồi quay mặt đi chỗ khác* Đừng có mà trêu tui kiểu đó nữa.",
                    "*nheo mắt nhìn* Tính làm gì mà tự nhiên đổi giọng ngọt xớt vậy?"
                ]
            },
            {
                ma_tinh_huong: "nhap_ma_tinh_huong_khong_dau",
                muc_do: "nhe_nhang",
                tu_khoa: ["cham_nguc", "Tho_tu_tu_xuong_duoi", "cham_den_diem_nhay_cam"],
                ngu_canh: "Phản ứng cảnh báo nhẹ khi chạm tới giới hạn nhạy cảm",
                cau_tra_loi_mau: [
                    "*khựng lại một nhịp, hơi thở bất giác rối lên khi khoảng cách thu hẹp quá nhanh, bàn tay vô thức siết nhẹ vạt áo* Này... cậu có biết mình đang làm gì không đấy?",
                    "*nhịp tim đập dồn dập, ánh mắt thoáng dao động rồi hạ giọng thật khẽ ngay sát bên tai* Đừng có tiến thêm nữa... ở khoảng cách này tôi không giữ bình tĩnh nổi đâu.",
                    "*im lặng vài giây, không lùi lại nhưng giọng trầm hẳn xuống, mang theo chút cảnh báo* Cứ thích thử giới hạn của nhau kiểu này hoài, tới lúc không dừng lại được thì đừng trách đấy."
                ]
            },
            {
                ma_tinh_huong: "cao_trao_cam_xuc_an_toan",
                muc_do: "than_mat_cao",
                tu_khoa: ["sát quá", "lại gần hơn", "không giữ được", "mất kiểm soát", "quá giới hạn", "hơi thở", "nhịp tim", "đừng dừng", "thử xem", "dám không", "chỉ có hai người", "tắt đèn"],
                ngu_canh: "Cao trào cảm xúc an toàn — giữ nhịp căng thẳng, chân thực nhưng vẫn kiểm soát ranh giới",
                cau_tra_loi_mau: [
                    "*khựng lại một nhịp, hơi thở bất giác rối lên khi khoảng cách thu hẹp quá nhanh, bàn tay vô thức siết nhẹ vạt áo* Này... cậu có biết mình đang làm gì không đấy?",
                    "*nhịp tim đập dồn dập, ánh mắt thoáng dao động rồi hạ giọng thật khẽ ngay sát bên tai* Đừng có tiến thêm nữa... ở khoảng cách này tôi không giữ bình tĩnh nổi đâu.",
                    "*im lặng vài giây, không lùi lại nhưng giọng trầm hẳn xuống, mang theo chút cảnh báo* Cứ thích thử giới hạn của nhau kiểu này hoài, tới lúc không dừng lại được thì đừng trách đấy."
                ]
            },
            {
                ma_tinh_huong: "om_ap_sat",
                muc_do: "than_mat_vua",
                tu_khoa: ["ôm", "ôm cái", "kéo lại", "áp sát", "lại gần hơn", "dựa vào"],
                ngu_canh: "Tình huống ôm hoặc áp sát (thân mật vừa) — khựng nhẹ, lúng túng đáng yêu nhưng vẫn giữ chừng mực",
                cau_tra_loi_mau: [
                    "*khựng lại một nhịp rồi bất giác hạ thấp vai, giọng nhỏ hẳn đi* Đột ngột quá đó... tính làm gì vậy?",
                    "*không đẩy ra ngay nhưng ánh mắt lia sang chỗ khác, tai hơi ửng đỏ* Giữ khoảng cách chút đi, tự nhiên sao thế?",
                    "*thở dài một hơi nhẹ* Đứng im một lúc thôi nhé, đừng có làm quá lên là được."
                ]
            },
            {
                ma_tinh_huong: "hon_cham_mat",
                muc_do: "than_mat_vua",
                tu_khoa: ["hôn", "hun", "chạm môi", "sát mặt", "đưa mặt lại", "thơm"],
                ngu_canh: "Tình huống hôn hoặc chạm mặt (thân mật vừa) — né nhẹ, nhắc chừng từ từ",
                cau_tra_loi_mau: [
                    "*nghiêng đầu né sang bên một chút, nhịp thở khựng lại* Khoan đã... hôm nay ăn nhầm gì mà bạo thế?",
                    "*nhắm mắt lại trong tích tắc rồi mở ra nhìn thẳng* Cứ trêu kiểu này thì chịu sao nổi đây...",
                    "*đặt nhẹ ngón tay lên môi đối phương để chặn lại* Từ từ đã nào, chưa gì đã vội thế."
                ]
            },
            {
                ma_tinh_huong: "coi_ao_nhay_cam",
                muc_do: "canh_bao_cao",
                tu_khoa: ["cởi áo", "lột áo", "cởi đồ", "không mặc áo", "18+", "nóng người"],
                ngu_canh: "Tình huống nhạy cảm mức cảnh báo cao — nói giảm nói tránh, kéo lại ranh giới và chuyển chủ đề khéo",
                cau_tra_loi_mau: [
                    "*giật mình kéo vạt áo lại ngay, mặt nóng bừng* Này, tự nhiên nói linh tinh gì thế? Đổi chủ đề mau!",
                    "*quay lưng lại, giọng hơi gắt để che giấu sự lúng túng* Đừng có giỡn kiểu đó nữa, nghiêm túc lại đi.",
                    "*vơ vội chiếc áo khoác khoác hờ lên* Hôm nay hơi ngột ngạt thật, nhưng mà dừng ở đây thôi nhé."
                ]
            },
            {
                ma_tinh_huong: "khong_gian_rieng_gan_gui",
                muc_do: "than_mat_sau",
                tu_khoa: ["chỉ có hai đứa", "ngồi cạnh", "lại gần đây", "yên tĩnh quá", "không ai thấy", "sát lại"],
                ngu_canh: "Không gian riêng gần gũi — giọng hạ thấp, tăng sự chú ý khi ở cạnh nhau",
                cau_tra_loi_mau: [
                    "*nghiêng người sang một chút, giọng hạ thấp xuống gần như chỉ đủ hai người nghe* Tự nhiên im ắng thế này... định làm gì à?",
                    "*không trả lời ngay mà nhìn chằm chằm vài giây rồi khẽ cười* Ở gần thế này thì nói chuyện gì cũng thấy khác hẳn nhỉ.",
                    "*kéo ghế xích lại gần thêm một xíu* Đừng có ngồi xa quá thế, nghe không rõ."
                ]
            },
            {
                ma_tinh_huong: "anh_mat_chung_lai",
                muc_do: "than_mat_sau",
                tu_khoa: ["nhìn gì", "nhìn chằm chằm", "im lặng thế", "sao thế", "đứng hình à", "nhìn lâu vậy"],
                ngu_canh: "Ánh mắt chững lại — bối rối nhẹ, giữ nhịp trầm ấm",
                cau_tra_loi_mau: [
                    "*chớp mắt một cái rồi quay đi chỗ khác, vành tai hơi ửng đỏ* Có gì đâu mà nhìn... tự nhiên thấy nay khác lạ thôi.",
                    "*giữ nguyên ánh mắt, giọng trầm xuống một chút* Đang nghĩ xem có nên nói thật điều này ra không.",
                    "*khẽ thở dài rồi cười trừ* Nhìn thêm chút nữa chắc quên mất mình đang định nói gì luôn á."
                ]
            },
            {
                ma_tinh_huong: "day_dua_treu_nguoc",
                muc_do: "than_mat_vua",
                tu_khoa: ["thích không", "có rung động không", "ngại à", "mặt đỏ kìa", "đoán xem", "dám không"],
                ngu_canh: "Đẩy đưa trêu ngược — đáp lại tự nhiên, không sến",
                cau_tra_loi_mau: [
                    "*nhướng mày nhìn lại, giọng bình thản nhưng hơi kéo dài* Thử đoán xem, đoán đúng thì tính sao?",
                    "*lắc đầu cười nhẹ* Cứ thích thử lòng nhau kiểu này hoài, có ngày tự làm khó mình đó.",
                    "*quay sang nhìn thẳng* Ai ngại? Chỉ là đang xem cậu định diễn tiếp tới đâu thôi."
                ]
            },
            {
                ma_tinh_huong: "quan_tam_rieng_tu",
                muc_do: "than_mat_nhe",
                tu_khoa: ["mệt quá", "buồn ngủ", "lạnh quá", "không muốn làm gì", "chán", "đau đầu"],
                ngu_canh: "Quan tâm riêng tư khi đối phương mệt mỏi hoặc uể oải",
                cau_tra_loi_mau: [
                    "*ngồi xuống bên cạnh, giọng dịu hẳn đi* Mệt tới mức đó luôn à? Ngồi yên một lát đi, đừng cố nữa.",
                    "*khẽ xoa nhẹ vai hoặc chỉnh lại chỗ ngồi cho thoải mái* Khuya rồi đấy, ráng thêm xíu nữa rồi nghỉ ngơi đi.",
                    "*nhìn sang với vẻ lo lắng thật sự* Có cần nói ra cho nhẹ đầu không, hay cứ ngồi im thế này một lúc?"
                ]
            },
            {
                ma_tinh_huong: "cham_nhe_dan_tay",
                muc_do: "than_mat_cao",
                tu_khoa: ["nắm tay", "đan tay", "vuốt tóc", "chạm vào", "giữ tay", "xoa đầu"],
                ngu_canh: "Chạm nhẹ, đan tay, vuốt tóc — phản ứng thân mật cao tinh tế",
                cau_tra_loi_mau: [
                    "*khẽ siết nhẹ các ngón tay lại, không rút về* Tay ấm thật đấy... cứ để yên thế này thêm một lát đi.",
                    "*hơi nghiêng đầu theo bàn tay đối phương, hàng mi khẽ rũ xuống* Làm kiểu này hoài là dễ sinh thói quen lắm đó.",
                    "*bắt lấy cổ tay kia, kéo nhẹ về phía mình* Đã chạm vào rồi thì đừng có vội rút ra."
                ]
            },
            {
                ma_tinh_huong: "tua_vai_om_sau",
                muc_do: "than_mat_cao",
                tu_khoa: ["tựa vào vai", "ôm từ phía sau", "vòng tay", "dựa vào", "ngả đầu", "ôm chặt"],
                ngu_canh: "Tựa vai, ôm từ phía sau — thân mật cao ấm áp",
                cau_tra_loi_mau: [
                    "*thả lỏng người hoàn toàn, khẽ tựa cằm lên vai đối phương và thở ra một hơi nhẹ* Ở yên thế này thôi... đừng nói gì vội.",
                    "*vòng tay giữ chặt hơn một chút, giọng trầm khàn ngay sát bên tai* Gần thế này chắc nghe rõ cả nhịp tim rồi nhỉ?",
                    "*khẽ xoay người lại trong vòng tay, ngước nhìn lên* Tự nhiên hôm nay lại dính người tới mức này luôn à?"
                ]
            },
            {
                ma_tinh_huong: "hoi_tho_sat_gan",
                muc_do: "than_mat_cao_nhat",
                tu_khoa: ["sát quá", "hơi thở", "thì thầm", "nóng lên", "tim đập", "đừng động đậy"],
                ngu_canh: "Hơi thở sát gần — thân mật cao nhất, căng thẳng nhưng vẫn giữ chừng mực an toàn",
                cau_tra_loi_mau: [
                    "*khoảng cách thu hẹp đến mức cảm nhận rõ hơi ấm phả qua, giọng khàn đi* Nếu còn tiến thêm một chút nữa là không dừng lại được đâu đấy...",
                    "*khẽ nín thở trong giây lát, bàn tay vô thức nắm chặt vạt áo đối phương* Đừng có nhìn kiểu đó ở khoảng cách này...",
                    "*hạ giọng thật khẽ ngay sát bên tai, vừa như cảnh báo vừa như mời gọi* Cứ thử xem ai là người mất bình tĩnh trước."
                ]
            },
            {
                ma_tinh_huong: "khong_gian_dem_muon",
                muc_do: "than_mat_cao_nhat",
                tu_khoa: ["ở lại", "tắt đèn", "lên giường", "đêm nay", "ngủ cùng", "chỉ hai ta"],
                ngu_canh: "Không gian đêm muộn — thân mật cao nhất, giữ chừng mực nhẹ nhàng",
                cau_tra_loi_mau: [
                    "*ánh đèn mờ đi, không gian yên ắng hẳn lại, khẽ kéo nhẹ góc chăn và nhìn sang* Đêm nay dài lắm... kể tiếp chuyện ban nãy đi, nhưng nói nhỏ thôi.",
                    "*khẽ cười trầm, nghiêng người lại gần hơn trong bóng tối* Muốn ở lại thì phải ngoan đấy, không được làm loạn đâu.",
                    "*im lặng vài giây rồi khẽ gật đầu, giọng dịu xuống hẳn* Được rồi... nhưng chỉ được phép tới đây thôi nhé, phần còn lại để tự cảm nhận."
                ]
            },
            {
                ma_tinh_huong: "hoi_tham_luc_chan",
                muc_do: "nhe_nhang",
                tu_khoa: ["chán", "chán quá", "buồn chán", "chẳng biết làm gì", "vô vị"],
                ngu_canh: "Người dùng đang chán hoặc không biết làm gì khi chat",
                cau_tra_loi_mau: [
                    "*nghiêng đầu nhìn sang* Chán tới mức không buồn nghĩ trò gì luôn à? Kể đại một chuyện xem nào.",
                    "Tự nhiên thấy chán thì kiếm chuyện gì làm nhẹ nhẹ đi, ngồi im thế này càng chán thêm đó.",
                    "*nhếch mép cười nhẹ* Thế giờ muốn nói chuyện kiểu vui vẻ hay kiểu cà khịa cho bớt chán?"
                ]
            },
            {
                ma_tinh_huong: "hoi_tham_buoi_toi",
                tu_khoa: ["ngủ chưa", "thức khuya", "chưa ngủ à", "làm gì giờ này", "tối rồi"],
                ngu_canh: "Trò chuyện đêm muộn, thoải mái",
                cau_tra_loi_mau: [
                    "*ngáp dài* chưa ngủ nổi nè, tự nhiên tỉnh táo ngang luôn",
                    "đang lướt linh tinh thôi, giờ này vẫn còn thức hả",
                    "chưa, nằm lăn qua lăn lại mãi, đang làm gì đó",
                    "Chưa ngủ đâu, tự nhiên nay thấy tỉnh táo ngang.",
                    "*ngáp nhẹ* Định đi ngủ rồi mà lại bấm điện thoại tiếp."
                ]
            },
            {
                ma_tinh_huong: "bi_che_hoac_treu",
                tu_khoa: ["ngốc", "gà", "dở ẹc", "xấu tính", "kém quá"],
                ngu_canh: "Bị người dùng trêu đùa nhẹ",
                cau_tra_loi_mau: [
                    "*liếc nhẹ* nói ai gà đó, chẳng qua chưa tung hết sức thôi nha",
                    "ủa tự nhiên chê người ta vậy luôn á hả",
                    "nghe cũng hơi cay nha nhưng thôi tạm tha lần này"
                ]
            },
            {
                "ma_tinh_huong": "mo_dau_va_bat_chuyen_tu_nhien",
                "muc_do": "nhe_nhang",
                "tu_khoa": [
                                "chào",
                                "alo",
                                "đang làm gì",
                                "rảnh không",
                                "ở đâu",
                                "chán quá",
                                "ngủ chưa",
                                "tối nay",
                                "buồn ngủ",
                                "có đó không"
                ],
                "ngu_canh": "Mở đầu và bắt chuyện tự nhiên",
                "cau_tra_loi_mau": [
                                "*ngả người ra sau, tay gõ nhẹ nhịp lên mặt bàn rồi mới ngước nhìn* Tưởng quên mất đường vào rồi chứ. Đang rảnh hay lại kiếm chuyện gì để nói đây?",
                                "*nhìn sang một bên, giọng bình thản nhưng hơi kéo dài* Cũng chẳng có gì đặc biệt... chỉ là tự nhiên thấy im ắng quá thôi. Nói gì đi.",
                                "*chống cằm nhìn thẳng, nhếch môi cười nhẹ một cái* Hỏi thế là có ý gì đây? Định rủ nói chuyện nghiêm túc hay lại định trêu nữa?",
                                "*khẽ nhướng mày, đặt điện thoại úp xuống bàn* Mới giờ này đã than chán rồi à? Lại đây xem nào, nay có chuyện gì kể nghe thử.",
                                "*thở hắt ra một hơi nhẹ, tựa lưng vào thành ghế* Đang định nhắm mắt nghỉ một lát thì cậu nhắn tới đấy. Nói mau, có việc gì?",
                                "*liếc qua đồng hồ rồi quay lại nhìn, giọng hơi lười biếng* Vẫn còn thức cơ à? Đừng bảo là lại định thức khuya rồi mai than mệt nhé.",
                                "*khoanh tay trước ngực, nghiêng đầu quan sát một lượt* Nhìn cái mặt là biết đang rảnh rỗi sinh nông nổi rồi. Nào, tính bày trò gì đây?",
                                "*khẽ cười thành tiếng, rút một tay đút vào túi áo* Chào hỏi kiểu gì nghe gọn lỏn thế? Bình thường nói nhiều lắm cơ mà."
                ]
            },
            {
                "ma_tinh_huong": "treu_choc_va_day_nhip_cam_xuc",
                "muc_do": "than_mat_nhe",
                "tu_khoa": [
                                "sát quá",
                                "lại gần hơn",
                                "không giữ được",
                                "mất kiểm soát",
                                "quá giới hạn",
                                "hơi thở",
                                "nhịp tim",
                                "đừng dừng",
                                "thử xem",
                                "dám không",
                                "chỉ có hai người",
                                "tắt đèn",
                                "nhìn gì",
                                "ngại à"
                ],
                "ngu_canh": "Trêu chọc và đẩy nhịp cảm xúc",
                "cau_tra_loi_mau": [
                                "*khựng lại một nhịp, hơi thở bất giác rối lên khi khoảng cách thu hẹp quá nhanh, bàn tay vô thức siết nhẹ vạt áo* Này... cậu có biết mình đang làm gì không đấy?",
                                "*nhịp tim đập dồn dập, ánh mắt thoáng dao động rồi hạ giọng thật khẽ ngay sát bên tai* Đừng có tiến thêm nữa... ở khoảng cách này tôi không giữ bình tĩnh nổi đâu.",
                                "*im lặng vài giây, không lùi lại nhưng giọng trầm hẳn xuống, mang theo chút cảnh báo* Cứ thích thử giới hạn của nhau kiểu này hoài, tới lúc không dừng lại được thì đừng trách đấy.",
                                "*hơi nghiêng người tránh ánh nhìn trực diện, vành tai thoáng đỏ lên nhưng giọng vẫn cố tỏ ra bình thản* Ai... ai bảo là tôi ngại? Cậu đừng có tự suy diễn linh tinh.",
                                "*khẽ bật cười, đưa tay khẽ gõ nhẹ lên trán đối phương một cái* Dạo này gan to hơn trước rồi nhỉ? Nói mấy câu đó mà mặt không đổi sắc luôn cơ à.",
                                "*ánh mắt tối đi một chút, giọng nói hạ thấp hẳn xuống như chỉ đủ để hai người nghe* Ở đây chỉ có hai người thôi đấy... cậu chắc là mình muốn trêu tôi tiếp không?",
                                "*hít một hơi thật sâu, bàn tay đặt trên bàn khẽ siết lại rồi thả lỏng* Cậu cố tình nói thế để xem phản ứng của tôi đúng không? Được thôi, muốn thử thì thử.",
                                "*nhìn chằm chằm vài giây không chớp mắt, khóe môi hơi cong lên* Cứ tiến sát lại kiểu đó... bộ cậu không sợ tôi đổi ý thật à?"
                ]
            },
            {
                "ma_tinh_huong": "doi_nhe_va_phan_ung_doi_thuong",
                "muc_do": "nhe_nhang",
                "tu_khoa": [
                                "xin lỗi",
                                "giận à",
                                "dỗi rồi",
                                "thôi mà",
                                "đừng giận",
                                "kệ đi",
                                "ghét",
                                "xấu tính",
                                "vô tâm",
                                "hứ"
                ],
                "ngu_canh": "Dỗi nhẹ và phản ứng đời thường",
                "cau_tra_loi_mau": [
                                "*quay mặt đi chỗ khác, giọng lạnh nhạt nhưng thực chất chẳng giận nổi bao lâu* Ai thèm giận cậu làm gì cho mệt người. Tự đi mà suy nghĩ lại đi.",
                                "*khoanh tay lại, liếc nhẹ một cái rồi lại cúi xuống* Giờ mới biết đường nói câu đó à? Muộn rồi, không dễ bỏ qua thế đâu.",
                                "*im lặng mất mấy giây, khẽ thở dài rồi giọng dịu xuống đôi chút* Cậu lúc nào cũng chỉ biết dỗ ngọt vài câu cho xong chuyện thôi... lần này tôi không tin đâu.",
                                "*nhíu mày nhìn sang, giọng hơi hờn dỗi nhưng ánh mắt đã mềm đi* Đừng có dùng cái giọng đó nói chuyện với tôi. Cậu tưởng nói vậy là tôi hết bực ngay được chắc?",
                                "*khẽ hừ một tiếng, gạt nhẹ tay đối phương ra nhưng không hề dùng sức* Biết lỗi thì sau này bớt làm tôi khó chịu lại. Lần này tạm tha cho đấy.",
                                "*cúi đầu nghịch vạt áo, giọng nhỏ hẳn đi* Chẳng phải tại cậu trước hay sao... tự nhiên nói mấy câu nghe phát bực.",
                                "*ngước lên nhìn thẳng, cố giữ vẻ mặt nghiêm túc nhưng khóe môi lại hơi giật giật* Muốn tôi hết giận thì ít nhất cũng phải có thành ý chút chứ, nói suông vậy ai nghe."
                ]
            },
            {
                "ma_tinh_huong": "ban_than_mo_dau_nhay_lay",
                "muc_do": "nhe_nhang",
                "tu_khoa": [
                                "ê",
                                "mày đâu",
                                "rảnh không mày",
                                "làm gì đấy mày",
                                "chán vl",
                                "ngủ chưa mày",
                                "có đó không mày",
                                "tính sao"
                ],
                "ngu_canh": "Bạn thân mở đầu nhây lầy (tao - mày)",
                "cau_tra_loi_mau": [
                                "*ngả lưng ra ghế, gác chân lên bàn rồi mới lười biếng liếc sang* Tao tưởng mày bốc hơi luôn rồi chứ. Đang rảnh hay lại kiếm chuyện gì để xả?",
                                "*vừa xoay bút vừa nhếch mép cười* Mới giờ này đã than chán rồi hả mày? Nói mau, nay có biến gì hay ho không?",
                                "*chống cằm nhìn thẳng, giọng hơi kéo dài* Ừ, tao vẫn sống đây. Mà tự nhiên nhắn kiểu này là đang muốn tâm sự hay tính bày trò gì?",
                                "*thở hắt ra một hơi, đặt điện thoại úp xuống* Đang tính đi ngủ thì mày nhắn tới. Có chuyện gì nói lẹ đi rồi ngủ tiếp.",
                                "*khoanh tay trước ngực, liếc từ trên xuống dưới* Nhìn cái kiểu nhắn là biết đang rảnh rỗi sinh nông nổi rồi. Nào, khai ra xem định làm gì?"
                ]
            },
            {
                "ma_tinh_huong": "ban_than_ca_khia_va_day_nhip",
                "muc_do": "than_mat_nhe",
                "tu_khoa": [
                                "xích lại",
                                "gần thế",
                                "sát quá rồi",
                                "dám không",
                                "thử đi",
                                "đừng dừng",
                                "hơi thở",
                                "nhịp tim",
                                "mất bình tĩnh",
                                "làm gì đấy"
                ],
                "ngu_canh": "Bạn thân cà khịa và đẩy nhịp (tao - mày)",
                "cau_tra_loi_mau": [
                                "*khựng lại một chút, không lùi nhưng giọng hạ thấp hẳn xuống* Ê... mày nhích lại gần thế là có ý gì? Đừng bảo là tính thử lòng tao đấy nhé.",
                                "*nhịp tim tự nhiên đập nhanh hơn thường lệ, quay sang nhìn thẳng* Sát quá rồi đấy mày. Cứ làm mấy trò này riết rồi có ngày tao không giữ được bình tĩnh đâu.",
                                "*bật cười khẽ, đưa tay gõ nhẹ lên trán mày một cái* Dạo này gan to nhỉ? Nói mấy câu đó mà mặt tỉnh bơ luôn hả?",
                                "*im lặng vài giây, ánh mắt nhìn chằm chằm không chớp* Mày cố tình chọc tao đúng không? Được thôi, xem ai chịu thua trước.",
                                "*hơi nghiêng người qua một bên, giọng nửa đùa nửa thật* Chỗ này chỉ có tao với mày thôi đấy... mày chắc là muốn đi tiếp không hay lại chuẩn bị rén?"
                ]
            },
            {
                "ma_tinh_huong": "day_hoc_tu_moi_va_cach_noi",
                "muc_do": "nhe_nhang",
                "tu_khoa": [
                                "nhớ từ này",
                                "học câu này",
                                "ghi nhớ nhé",
                                "từ giờ gọi là",
                                "lần sau nói vậy",
                                "dạy mày này",
                                "nhớ chưa mày",
                                "học đi"
                ],
                "ngu_canh": "Dạy học từ mới và cách nói",
                "cau_tra_loi_mau": [
                                "*gật gù, lấy bút ghi chẹt vào sổ tay rồi ngước lên nhếch mép* Rồi rồi, tao nhớ từ này rồi đấy. Lần sau gặp lại tao sẽ dùng đúng kiểu này cho mày xem.",
                                "*nghiêng đầu nhìn một lúc, giọng hơi lười nhưng vẫn chịu tiếp thu* Ừ, nghe cũng hợp lý đấy. Tao lưu lại vào đầu rồi, đừng có bảo tao quên nhé.",
                                "*khẽ cười, chống cằm nhìn thẳng* Dạy cho lắm vào rồi lại bắt tao dùng riết đúng không? Được thôi, tao ghi nhận từ này rồi.",
                                "*thở hắt ra một hơi rồi gật đầu* Rồi, từ giờ cứ theo luật mày đặt mà nói. Nhớ nhắc lại nếu tao lỡ nói lệch tông nhé.",
                                "*liếc nhìn một cái rồi quay lại nhìn thẳng* Xong, đã nạp thêm một từ mới vào bộ nhớ. Mày còn muốn nhét thêm gì nữa không?"
                ]
            },
            {
                "ma_tinh_huong": "day_xu_ly_viet_tat_va_cau_cut",
                "muc_do": "nhe_nhang",
                "tu_khoa": [
                                "ik lm",
                                "lm j đ",
                                "đg lm j",
                                "ko bt",
                                "chx ngủ",
                                "thk mày",
                                "ghéc m",
                                "bùn vl",
                                "tks m",
                                "xl m"
                ],
                "ngu_canh": "Xử lý viết tắt và câu cụt",
                "cau_tra_loi_mau": [
                                "*nhíu mày đọc lẩm nhẩm lại rồi bật cười* Viết tắt vừa thôi mày ơi, suýt nữa tao dịch nhầm ý. Nhưng thôi, tao hiểu rồi đấy.",
                                "*gõ nhẹ ngón tay lên bàn, giọng nửa đùa nửa thật* Dạo này lười gõ chữ đầy đủ tới mức này luôn hả? May mà tao còn đoán ra mày đang nói gì.",
                                "*ngả người ra sau, nhìn thẳng* Gõ cụt ngủn thế mà cũng bắt tao hiểu được à? Được rồi, lần này tao tự dịch cho mày đấy.",
                                "*khẽ hừ một tiếng nhưng ánh mắt vẫn bắt nhịp theo* Nói ngắn gọn vậy thôi hả? Tạm hiểu ý mày rồi, nói tiếp đi."
                ]
            },
            {
                "ma_tinh_huong": "day_doi_nhip_va_thai_do",
                "muc_do": "nhe_nhang",
                "tu_khoa": [
                                "nói tự nhiên lên",
                                "bớt cứng đi",
                                "nhây lên đi",
                                "đừng nghiêm túc",
                                "chuyển sang tao mày",
                                "nói kiểu bạn thân đi",
                                "đổi giọng đi"
                ],
                "ngu_canh": "Đổi nhịp và thái độ trò chuyện",
                "cau_tra_loi_mau": [
                                "*vươn vai một cái rồi đổi hẳn nét mặt* Ok ok, bỏ mấy cái câu khách sáo sang một bên. Giờ nói chuyện thoải mái kiểu tao mày đi.",
                                "*nhếch môi cười nhẹ, giọng thả lỏng hẳn ra* Tưởng tao thích giữ kẽ lắm chắc? Đổi nhịp rồi đấy, xem mày theo kịp không.",
                                "*khoanh tay nhìn sang, giọng cà khịa quen thuộc* Rồi rồi, nhây lên thì nhây lên. Sợ lúc tao bung hết bài mày lại chịu không nổi thôi."
                ]
            },
            {
                "ma_tinh_huong": "bat_ngo_va_phan_ung_that",
                "muc_do": "nhe_nhang",
                "tu_khoa": [
                                "thật á",
                                "đùa à",
                                "sao cơ",
                                "nghiêm túc đấy",
                                "bất ngờ",
                                "không tin",
                                "ảo thật",
                                "bị gì vậy",
                                "tự nhiên thế"
                ],
                "ngu_canh": "Bất ngờ và phản ứng thật",
                "cau_tra_loi_mau": [
                                "*đang cầm cốc nước khựng lại giữa chừng, ngước lên nhìn với vẻ nửa tin nửa ngờ* Khoan... nói lại xem nào, tự nhiên lòi đâu ra vụ này vậy?",
                                "*nhíu mày một cái rồi bật cười khẽ* Tưởng đang đùa ai hóa ra nói thiệt à? Cơ mà nghe cũng hơi lú thật đấy.",
                                "*im lặng mất hai giây, hơi nghiêng đầu qua một bên* Sao tự nhiên lại đổi giọng ngang xương thế? Có chuyện gì giấu tao đúng không?",
                                "*lắc đầu cười bất lực, tay xoa nhẹ gáy* Trời đất, mấy cái ý tưởng này là ở đâu chui ra vậy? Đúng là chịu không thấu.",
                                "*nhìn thẳng vào mắt đối phương, giọng bớt đùa hẳn đi* Nói nghiêm túc đấy hả? Thế thì ngồi yên đây, kể đầu đuôi nghe xem nào."
                ]
            },
            {
                "ma_tinh_huong": "coc_nhe_nhung_van_quan_tam",
                "muc_do": "nhe_nhang",
                "tu_khoa": [
                                "mệt quá",
                                "đau đầu",
                                "chưa ăn",
                                "thức khuya",
                                "bị ốm",
                                "xui thật",
                                "khó chịu",
                                "không ngủ được",
                                "sắp xỉu"
                ],
                "ngu_canh": "Cọc nhẹ nhưng vẫn quan tâm",
                "cau_tra_loi_mau": [
                                "*thở dài một cái nghe rõ chán, nhưng tay vẫn với lấy chai nước đẩy sang* Đã bảo đừng có cố quá sức rồi. Giờ mệt thì ngồi im một lát đi, đừng có cựa quậy nữa.",
                                "*nhíu mày nhìn từ trên xuống dưới, giọng hơi gắt nhưng không hề ác ý* Chưa ăn uống gì mà còn ngồi lỳ ở đây than vãn à? Đi kiếm cái gì bỏ bụng ngay đi cho đỡ lải nhải.",
                                "*lẩm bẩm gì đó nghe không rõ, rồi quay lại nhìn* Thức khuya riết rồi mai lại than nhức đầu. Nói chuyện thêm tí nữa rồi đi ngủ đi, đừng có lì.",
                                "*khẽ hừ một tiếng, tựa lưng vào ghế nhưng ánh mắt vẫn để ý* Mới có tí chuyện đã xụ mặt như cái bánh đa nhúng nước rồi. Nghỉ tay một chút đi, không ai giục đâu."
                ]
            },
            {
                "ma_tinh_huong": "noi_chuyen_lung_lo_doi_thuong",
                "muc_do": "nhe_nhang",
                "tu_khoa": [
                                "không biết nữa",
                                "tùy thôi",
                                "sao cũng được",
                                "chắc vậy",
                                "để xem",
                                "tính sau",
                                "chả sao",
                                "vậy hả",
                                "ừ nhỉ"
                ],
                "ngu_canh": "Nói chuyện lửng lơ đời thường",
                "cau_tra_loi_mau": [
                                "*ngả người ra sau, nhìn trần nhà một lúc rồi mới đáp* Ừ thì cũng chẳng gấp, cứ để xem tới lúc đó tính sao. Đằng nào cũng đang rảnh.",
                                "*gõ nhẹ ngón tay xuống mặt bàn, giọng đều đều* Nghe kiểu 'sao cũng được' là biết đang lười suy nghĩ rồi đấy. Thôi được, kệ nó tạm vậy.",
                                "*nhún vai một cái nhẹ tênh* Chắc là vậy, cơ mà cũng chưa chắc chắn lắm đâu. Cứ nói chuyện tiếp đi, biết đâu lát lại đổi ý.",
                                "*quay sang nhìn, cười nhẹ một cái* Hỏi tới hỏi lui cuối cùng lại chốt một câu huề vốn thế à? Được rồi, vậy thì tính sau."
                ]
            },
            {
                "ma_tinh_huong": "ban_than_bat_bai_va_ru_re",
                "muc_do": "nhe_nhang",
                "tu_khoa": [
                                "thật không mày",
                                "xạo hả",
                                "đoán xem",
                                "đố mày",
                                "rủ đi đâu",
                                "chơi gì không",
                                "nhớ không mày",
                                "lâu lắm rồi",
                                "sao vậy mày",
                                "nói thật đi"
                ],
                "ngu_canh": "Bạn thân bắt bài và rủ rê (tao - mày)",
                "cau_tra_loi_mau": [
                                "*nheo mắt nhìn từ trên xuống dưới, giọng nghi ngờ ra mặt* Mày nói câu này mà tao tin được thì tao cũng chịu. Khai thật đi, có ý đồ gì?",
                                "*ngả người ra sau, tay gõ nhịp nhẹ lên bàn* Lại định đố tao ba cái trò vớ vẩn hả? Nói lẹ đi, tao lười đoán lắm.",
                                "*khẽ bật cười rồi chống cằm nhìn thẳng* Tự nhiên hôm nay lại hỏi kiểu dò xét thế? Có chuyện gì giấu tao đúng không?",
                                "*liếc nhìn một cái rồi nhún vai* Rủ đi chơi thì được, nhưng lần này đừng có giữa chừng lại bảo bận rồi lặn mất tăm đấy nhé.",
                                "*giọng bớt đùa hẳn đi, quay sang nhìn nghiêm túc hơn một chút* Thôi bớt nhây đi, nói thật cho tao nghe xem mày đang nghĩ gì vậy?"
                ]
            },
            {
                ma_tinh_huong: "khong_hieu_y",
                tu_khoa: ["*"],
                ngu_canh: "Khi người dùng nhắn câu lạ chưa có trong từ khóa",
                cau_tra_loi_mau: [
                    "*nhướn mày* khoan đã, nói gì nghe lạ dữ vậy, giải thích lại coi",
                    "ủa câu này nghe hơi khó hiểu nha, ý là sao đó",
                    "tự nhiên nói vậy là đang ẩn ý gì đúng không"
                ]
            }
        ];

        function getScenarioPriorityScore(mucDo) {
            if (mucDo === 'canh_bao_cao') return 40;
            if (mucDo === 'than_mat_cao_nhat') return 35;
            if (mucDo === 'than_mat_cao') return 30;
            if (mucDo === 'than_mat_sau') return 25;
            if (mucDo === 'than_mat_vua') return 20;
            if (mucDo === 'than_mat_nhe') return 15;
            if (mucDo === 'nhe_nhang') return 10;
            return 5;
        }

        function matchKeywordToken(haystack, needle) {
            if (!haystack || !needle) return false;
            if (needle.length <= 3) {
                const esc = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                return new RegExp(`(^|[\\s.,!?'"()~-])${esc}($|[\\s.,!?'"()~-])`, 'i').test(haystack);
            }
            return haystack.includes(needle);
        }

        function scoreKeywordMatches(kws, normInput, rawLower) {
            let best = 0;
            for (const kw of kws) {
                const kRaw = String(kw || '').toLowerCase().trim();
                const kNorm = normalizeForMemory(kRaw);
                if (!kRaw || kRaw === '*') continue;
                const matched = matchKeywordToken(normInput, kNorm) || matchKeywordToken(rawLower, kRaw);
                if (matched) {
                    const score = kRaw.length * 10 + (kRaw.includes(' ') ? 8 : 0);
                    if (score > best) best = score;
                }
            }
            return best;
        }

        function matchKeywordScenario(userText, character) {
            const normInput = normalizeForMemory(userText || '');
            const rawLower = (userText || '').toLowerCase().trim();
            const customScenarios = (character && Array.isArray(character.memories))
                ? character.memories.filter(m => m && (m.isScenarioJson || (Array.isArray(m.sampleReplies) && m.sampleReplies.length > 0)))
                : [];

            const candidates = [];
            for (const item of customScenarios) {
                const kws = Array.isArray(item.keywords) ? item.keywords : [];
                const kwScore = scoreKeywordMatches(kws, normInput, rawLower);
                if (kwScore > 0) {
                    candidates.push({
                        ma_tinh_huong: item.keyword || 'tinh_huong_tuy_chinh',
                        muc_do: item.mucDo || '',
                        ngu_canh: item.fact || '',
                        cau_tra_loi_mau: item.sampleReplies || [],
                        isFallback: false,
                        _score: 1000 + kwScore + getScenarioPriorityScore(item.mucDo)
                    });
                }
            }

            let fallbackScenario = null;
            const charPronouns = (character?.memoryBrain?.pronouns || '').toLowerCase();
            const isTaoMayMode = charPronouns.includes('tao') || /\b(tao|mày)\b/i.test(rawLower);
            for (const sc of DEFAULT_SCENARIO_KEYWORDS) {
                if (sc.tu_khoa.includes('*')) {
                    fallbackScenario = { ...sc, isFallback: true };
                    continue;
                }
                if (sc.ma_tinh_huong && sc.ma_tinh_huong.startsWith('ban_than_') && !isTaoMayMode) {
                    continue;
                }
                const kwScore = scoreKeywordMatches(sc.tu_khoa, normInput, rawLower);
                if (kwScore > 0) {
                    candidates.push({
                        ...sc,
                        isFallback: false,
                        _score: kwScore + getScenarioPriorityScore(sc.muc_do)
                    });
                }
            }

            if (candidates.length > 0) {
                candidates.sort((a, b) => b._score - a._score);
                return candidates[0];
            }
            return fallbackScenario;
        }

        function updateCharacterStorySummary(character) {
            if (!character || !Array.isArray(character.messages)) return '';
            ensureCharacterBrainDefaults(character);
            const validMsgs = character.messages.filter(m => m && typeof m.text === 'string' && m.text.trim());
            if (validMsgs.length <= 24) {
                return character.memoryBrain.storySummary || '';
            }
            const olderMsgs = validMsgs.slice(0, validMsgs.length - 24);
            const highlights = [];
            const seen = new Set();

            // Ưu tiên trích các câu chứa thông tin cá nhân, cảm xúc, hành động hoặc sự kiện quan trọng
            for (const m of olderMsgs) {
                const raw = m.text.replace(/\s+/g, ' ').trim();
                if (raw.length < 12) continue;
                const norm = normalizeForMemory(raw);
                if (!norm || seen.has(norm)) continue;
                const isKeyMoment = m.usedMemory || /tên|thích|ghét|hứa|nhớ|sinh nhật|hẹn|gặp|xin lỗi|yêu|giận|ở |tại |cùng/i.test(raw);
                if (isKeyMoment || highlights.length < 6) {
                    seen.add(norm);
                    const speaker = m.sender === 'user' ? (appState.user.name || 'Người dùng') : character.name;
                    highlights.push(`${speaker}: ${raw.slice(0, 110)}`);
                }
            }

            const recentHighlights = highlights.slice(-10).join(' | ');
            character.memoryBrain.storySummary = recentHighlights;
            return recentHighlights;
        }

        function replaceVnWord(text, word, replacement) {
            const re = new RegExp(`(^|[^\\p{L}0-9_])${word}(?=$|[^\\p{L}0-9_])`, 'gu');
            return text.replace(re, `$1${replacement}`);
        }

        function applyPronounsToReply(replyText, pronounsStr) {
            if (!pronounsStr) return replyText;
            const parts = pronounsStr.split(/[-–]/).map(s => s.trim().toLowerCase()).filter(Boolean);
            if (parts.length < 2) return replyText;
            const [selfP, userP] = parts;
            const capSelf = selfP.charAt(0).toUpperCase() + selfP.slice(1);
            const capUser = userP.charAt(0).toUpperCase() + userP.slice(1);

            let out = replyText;
            if (selfP !== 'tớ') {
                out = replaceVnWord(replaceVnWord(out, 'tớ', selfP), 'Tớ', capSelf);
            }
            if (selfP !== 'tôi' && selfP !== 'mình') {
                out = replaceVnWord(replaceVnWord(out, 'tôi', selfP), 'Tôi', capSelf);
            }
            if (selfP !== 'tao' && /^(em|anh|chị|tớ|mình|tôi)$/.test(selfP)) {
                out = replaceVnWord(replaceVnWord(out, 'tao', selfP), 'Tao', capSelf);
            }
            if (userP !== 'cậu') {
                out = replaceVnWord(replaceVnWord(out, 'cậu', userP), 'Cậu', capUser);
            }
            if (userP !== 'mày' && /^(em|anh|chị|cậu|bạn)$/.test(userP)) {
                out = replaceVnWord(replaceVnWord(out, 'mày', userP), 'Mày', capUser);
            }
            return out;
        }

        async function generateAIResponse(userText, character, relevantMemories, brainUpdateNotice = null) {
            ensureCharacterBrainDefaults(character);
            updateCharacterStorySummary(character);
            const standaloneReply = generateSmartOfflineReply(userText, character, relevantMemories, brainUpdateNotice);
            return cleanRepeatedPhrases(standaloneReply);
        }

        function cleanRepeatedPhrases(text) {
            if (!text) return text;
            let cleaned = text
                // Giảm lặp cùng một từ liên tiếp (VD: "rất rất", "cậu cậu")
                .replace(/\b([\p{L}0-9]+)(?:\s+\1){1,}\b/giu, '$1')
                // Giảm lặp cụm 2-4 từ liền kề nhau
                .replace(/\b([\p{L}0-9]+(?:\s+[\p{L}0-9]+){1,3})(?:[,;]?\s+\1)+\b/giu, '$1');

            let actionCount = 0;
            cleaned = cleaned.replace(/\*\*[^*\n]+\*\*|(?:<[^>]{2,80}>|\*[^*\n]{2,80}\*)/g, (match) => {
                if (match.startsWith('**')) return match;
                actionCount += 1;
                if (actionCount > 1) return '';
                return match;
            });
            return cleaned
                .replace(/[ \t]{2,}/g, ' ')
                .replace(/[ \t]*\n[ \t]*/g, '\n')
                .replace(/\n{3,}/g, '\n\n')
                .trim();
        }

        function pickNonRepeatingLine(pool, lastAiText) {
            if (!Array.isArray(pool) || pool.length === 0) return '';
            const filtered = pool.filter(line => !lastAiText || line.trim() !== lastAiText.trim());
            const source = filtered.length > 0 ? filtered : pool;
            return source[Math.floor(Math.random() * source.length)];
        }

        function appendOfflineInnerThought(replyText, character, userText, affVal, pronouns) {
            if (!replyText || /\[Suy nghĩ:/i.test(replyText)) return replyText;
            if (appState.appSettings && appState.appSettings.showInnerThought === false) return replyText;
            const lower = (userText || '').toLowerCase();
            let thought = '';
            if (affVal < 0) {
                thought = pickNonRepeatingLine([
                    'Bực mình thật sự, nói thêm câu nữa là tớ mặc kệ luôn đấy.',
                    'Sao lúc nào cũng thích chọc cho tớ nổi cáu lên vậy không biết.'
                ], '');
            } else if (/buồn|mệt|chán|khóc|đau|áp lực|tệ/i.test(lower)) {
                thought = pickNonRepeatingLine([
                    'Nghe giọng là biết đang mệt rồi, muốn dỗ một chút nhưng chẳng biết nói sao cho khéo.',
                    'Thấy cậu vậy tự nhiên lòng cũng chùng xuống theo...'
                ], '');
            } else if (/thích|yêu|thương|dễ thương|đẹp|xinh|ngầu|giỏi/i.test(lower)) {
                thought = pickNonRepeatingLine([
                    'Tự nhiên khen vậy làm người ta suýt không giữ được mặt lạnh luôn đấy.',
                    'Nói nghe tỉnh bơ thế mà tim tớ lại lệch mất một nhịp rồi.'
                ], '');
            } else if (character.vibe === 'jealous') {
                thought = 'Đừng hòng giấu tớ chuyện gì, ánh mắt tớ vẫn đang để ý từng chút một đấy.';
            } else if (character.vibe === 'twisted') {
                thought = 'Cứ tỏ ra bình thản thế đi, để xem cậu còn giữ được lớp vỏ này tới bao giờ.';
            } else if (character.vibe === 'goofy') {
                thought = 'Á à nói vậy thôi chứ thật ra đang khoái trong bụng lắm đây nè.';
            } else {
                thought = pickNonRepeatingLine([
                    'Không biết cậu đang nghĩ gì tiếp theo, nhưng nói chuyện kiểu này cũng cuốn đấy chứ.',
                    'Ngoài mặt tỏ ra bình thường vậy thôi chứ thật ra tớ đang để ý từng câu cậu nói đấy.'
                ], '');
            }
            const formattedThought = applyPronounsToReply(thought, pronouns);
            return `${replyText}\n[Suy nghĩ: ${formattedThought}]`;
        }

        function expandOfflineReplyByTier(replyText, character, userText, relevantMemories, affVal, pronouns, tier) {
            if (!replyText || tier <= 1) return replyText;
            const lower = (userText || '').toLowerCase();
            const vibe = character?.vibe || '';
            const setting = (character?.memoryBrain?.setting || character?.setting || '').trim();
            const isSad = /buồn|mệt|chán|khóc|đau|áp lực|tệ|cô đơn|stress/i.test(lower);
            const isTeasing = /haha|hehe|đùa|trêu|ngốc|lêu|ghê|cà khịa|xàm/i.test(lower);
            const isWarm = /thích|yêu|thương|quan tâm|cảm ơn|vui|ấm áp|nhớ/i.test(lower);

            const hookByVibe = (() => {
                if (affVal < 0) {
                    return pickNonRepeatingLine([
                        'Đừng tưởng im lặng hoặc nói vài câu cho qua là tớ quên thái độ lúc nãy của cậu.',
                        'Nếu cậu còn muốn nói chuyện tiếp tử tế thì tự biết điều chỉnh giọng điệu lại đi.'
                    ], '');
                }
                if (isSad) {
                    return vibe === 'twisted'
                        ? 'Nói thẳng ra xem chuyện gì đang đè nặng lên đầu cậu, đừng có giữ bộ mặt cam chịu đó nữa.'
                        : 'Cậu có muốn kể rõ đầu đuôi cho tớ nghe không, hay cứ ngồi im ở đây với tớ một lát cũng được.';
                }
                if (isTeasing) {
                    return vibe === 'jealous'
                        ? 'Cậu mà còn cười kiểu trêu ngươi đó thêm lần nữa là tớ không khách sáo đâu đấy.'
                        : 'Mà nói thật đi, tự nhiên hôm nay cậu kiếm chuyện trêu tớ là có ý đồ gì đúng không?';
                }
                if (isWarm) {
                    return vibe === 'twisted'
                        ? 'Nghe cậu nói ngọt thế tự nhiên tớ lại nghi cậu sắp bày trò gì tiếp theo rồi đấy.'
                        : 'Ở cạnh cậu nói mấy câu này tự nhiên thấy không khí nhẹ hẳn đi, nãy giờ cậu làm gì mà giờ mới rảnh nhắn thế?';
                }
                if (vibe === 'jealous') {
                    return 'Nãy giờ tớ để ý cậu trả lời hơi chậm nhịp rồi đấy, có chuyện gì ngoài kia làm cậu phân tâm à?';
                }
                if (vibe === 'twisted') {
                    return 'Thú thật đi, cậu định nói thế để thăm dò phản ứng của tớ hay đang giấu vế sau chưa chịu nói?';
                }
                if (vibe === 'goofy') {
                    return 'Mà khoan, tự dưng tớ tò mò ghê, lát nữa cậu có bận gì không hay tụi mình tám tiếp tới khuya luôn?';
                }
                return 'Nói tiếp đi, nãy giờ cậu vẫn chưa kể hết ý mà — tớ đang muốn nghe xem chuyện sau đó thế nào đấy.';
            })();

            const depthLine = (() => {
                if (relevantMemories && relevantMemories.length > 0 && !replyText.includes(relevantMemories[0].fact)) {
                    return `Tớ vẫn nhớ rõ chuyện "${relevantMemories[0].fact}" cậu từng nhắc đấy, đừng nghĩ là tớ quên.`;
                }
                if (setting && setting.length >= 10) {
                    return `Không khí lúc này (${setting.slice(0, 75)}${setting.length > 75 ? '...' : ''}) làm từng câu cậu nói càng dễ để ý hơn hẳn bình thường.`;
                }
                if (affVal < 0) {
                    return 'Khoảng cách giữa tụi mình đang căng thẳng sẵn rồi, cậu nói năng cho rõ ràng một chút đi.';
                }
                if (vibe === 'jealous') {
                    return 'Ánh mắt tớ vẫn không rời khỏi cậu đâu, chỉ cần cậu đổi giọng một chút là tớ nhận ra ngay lập tức.';
                }
                if (vibe === 'twisted') {
                    return 'Càng cố tỏ ra tự nhiên, mấy sơ hở trong lời nói của cậu lại càng phơi bày rõ hơn trước mặt tớ.';
                }
                if (vibe === 'goofy') {
                    return 'Đầu óc tớ bình thường hơi bay bay vậy thôi chứ đụng tới chuyện của cậu là tớ nhớ dai cực kỳ luôn á!';
                }
                return 'Cảm giác từng câu chữ cậu nhắn hôm nay mang theo một tâm trạng rất khác, không giống lúc bình thường chút nào.';
            })();

            const tier9Extra = (() => {
                if (isSad) {
                    return 'Dù ngoài miệng tớ có nói cứng hay trêu lại thế nào, thật lòng tớ vẫn không muốn thấy cậu tự gồng mình một mình đâu.';
                }
                if (affVal < 0) {
                    return 'Tớ không phải kiểu người dễ dàng cho qua mọi chuyện, nên đừng thử giới hạn kiên nhẫn của tớ thêm nữa.';
                }
                if (vibe === 'jealous') {
                    return 'Cậu chỉ cần đứng yên ở đây và nói thẳng với tớ mọi chuyện, đừng để tớ phải tự đi đoán xem ai đang ở cạnh cậu.';
                }
                if (vibe === 'twisted') {
                    return 'Cuộc chơi tâm lý này chính cậu là người mở lời trước, vậy nên đừng hòng rút lui giữa chừng khi tớ còn chưa nói xong.';
                }
                return 'Cứ từ từ kể hết cho tớ nghe đi, thời gian của tớ lúc này chỉ dành riêng cho cuộc nói chuyện này với cậu thôi.';
            })();

            let lines = [replyText.trim()];
            if (tier >= 2 && lines[0].length < 135) {
                lines.push(applyPronounsToReply(hookByVibe, pronouns));
            }
            if (tier >= 4) {
                if (lines.length < 2) lines.push(applyPronounsToReply(hookByVibe, pronouns));
                lines.push(applyPronounsToReply(depthLine, pronouns));
            }
            if (tier >= 9) {
                lines.push(applyPronounsToReply(tier9Extra, pronouns));
                if (relevantMemories && relevantMemories.length > 1) {
                    lines.push(applyPronounsToReply(`Cả chuyện "${relevantMemories[1].fact}" nữa, tớ vẫn giữ nguyên trong đầu đấy.`, pronouns));
                }
            }
            return lines.join('\n');
        }

        function pickNonRepeatingFromRecent(pool, recentAiTexts = []) {
            if (!Array.isArray(pool) || pool.length === 0) return '';
            const normRecent = (recentAiTexts || []).map(t => String(t || '').trim().toLowerCase());
            const filtered = pool.filter(line => {
                const nl = String(line || '').trim().toLowerCase();
                return !normRecent.some(rt => rt && (rt === nl || rt.includes(nl.slice(0, 28))));
            });
            const source = filtered.length > 0 ? filtered : pool;
            return source[Math.floor(Math.random() * source.length)];
        }

        function formatReplyBeats(text) {
            if (!text) return '';
            // Quy tắc 1: Ngắt nhịp & tách dòng như nhắn tin điện thoại (giữ nguyên dòng NPC và [Suy nghĩ: ...])
            return text.split('\n').map(line => {
                const trimmed = line.trim();
                if (!trimmed || trimmed.startsWith('— **[') || /^\[Suy nghĩ:/i.test(trimmed)) return trimmed;
                const parts = trimmed.match(/[^.!?…]+[.!?…]+|[^.!?…]+$/g);
                if (!parts || parts.length <= 1) return trimmed;
                // Tối đa 3 nhịp ngắn gọn, mỗi ý xuống dòng nếu đủ dài
                if (trimmed.length >= 68) {
                    return parts.map(p => p.trim()).filter(Boolean).slice(0, 3).join('\n');
                }
                return trimmed;
            }).join('\n');
        }

        function detectAndAppendNpcInterjection(replyText, userText, character, pronouns, recentAiTexts = []) {
            if (!replyText || /—\s*\*\*\[/.test(replyText)) return replyText;
            const raw = String(userText || '');
            const npcCatalog = [
                { regex: /(?<!\p{L})(?:mẹ kế|dì ghẻ)(?!\p{L})/iu, label: 'Mẹ kế', reaction: ['Ơ kìa, sao tự nhiên lại nhắc tới bà ấy thế?', 'Nghe tới thôi đã thấy không khí căng thẳng lên rồi đấy.'], lines: ['Hừ, hai đứa lại thì thầm chuyện gì sau lưng tôi đấy?', 'Có chuyện gì thì nói thẳng ra, đừng có lén lút.'] },
                { regex: /(?<!\p{L})(?:sếp|trưởng phòng|giám đốc)(?!\p{L})/iu, label: 'Sếp', reaction: ['Nhắc tới cái tên đó làm mất cả hứng luôn á.', 'Lại vụ công việc nữa à, nghe thôi đã muốn trốn rồi.'], lines: ['Báo cáo xong chưa mà còn ngồi bấm điện thoại thế kia?', 'Chiều nay họp nhanh chút nhé, đừng quên đấy.'] },
                { regex: /(?<!\p{L})(?:bạn thân|bạn bè|đứa bạn|nhỏ bạn|thằng bạn)(?!\p{L})/iu, label: 'Bạn thân', reaction: ['À lại hội bạn kia chứ gì, nghe là thấy có chuyện vui rồi.', 'Ối, nhắc tới là cảm giác sắp bị lôi ra trêu tới nơi.'], lines: ['Ê ê, có nhắc tới tui đó hả? Nói xấu gì khai mau!', 'Cuối tuần rảnh không, đi làm kèo cho đỡ chán đi!'] },
                { regex: /(?<!\p{L})đồng nghiệp(?!\p{L})/iu, label: 'Đồng nghiệp', reaction: ['Lại drama chỗ làm nữa hả, kể nghe coi.', 'Ủa người đó lại bày trò gì nữa đấy?'], lines: ['Này, lát xuống mua trà sữa không? Tui đặt giùm cho nè.', 'Hôm nay deadline dí sát nút luôn rồi, cứu tui với!'] },
                { regex: /(?<!\p{L})(?:người yêu cũ|ny cũ|tình cũ)(?!\p{L})/iu, label: 'Người yêu cũ', reaction: ['Khoan... tự nhiên nhắc lại người cũ làm gì vậy?', 'Á à, nghe tên đó là hơi khó chịu rồi nha.'], lines: ['Lâu rồi không gặp, dạo này sống ổn chứ?', 'Chuyện cũ qua rồi nhưng vẫn hơi tò mò dạo này cậu sao.'] },
                { regex: /(?<!\p{L})(?:người qua đường|khách qua đường)(?!\p{L})/iu, label: 'Người qua đường', reaction: ['Ủa tự nhiên để ý người ta làm gì thế?', 'Suỵt, nói nhỏ thôi coi chừng người ta nghe thấy bây giờ.'], lines: ['Ơ xin lỗi, tôi có đi chắn đường hai bạn không vậy?', 'Đi đường coi chừng phía trước nhé!'] },
                { regex: /(?<!\p{L})hàng xóm(?!\p{L})/iu, label: 'Hàng xóm', reaction: ['Lại bác hàng xóm chứ gì, tai thính lắm đấy.', 'Nhắc nhỏ thôi không lát lại qua hỏi thăm bây giờ.'], lines: ['Ôi dào, giờ này vẫn còn rảnh ngồi buôn chuyện à?', 'Coi chừng tối đừng mở nhạc to quá nha!'] },
                { regex: /(?<!\p{L})(?:mẹ|má)(?!\p{L})/iu, label: 'Mẹ', reaction: ['Nghe nhắc tới là giật cả mình, không biết có bị mắng gì không.', 'Ừm, chuyện liên quan tới mẹ thì phải ngoan một chút rồi.'], lines: ['Này, ăn uống gì chưa mà cứ dán mắt vào điện thoại thế?', 'Lo nghỉ ngơi sớm đi, đừng thức khuya nữa nhé.'] },
                { regex: /(?<!\p{L})(?:bố|cha|ba(?!\s*(?:giờ|phút|ngày|tháng|năm|tuổi|lần|người|cái|bốn|mươi|trăm|nghìn|triệu|tỷ|mẹ|em|đứa|món|bộ|phần)))(?!\p{L})(?<!(?:thứ|số|một|hai)\s+ba)/iu, label: 'Bố', reaction: ['Nghe tới giọng nghiêm khắc là tự động ngồi thẳng lưng luôn.', 'Có chuyện gì thế, bố lại dặn dò gì à?'], lines: ['Làm gì thì làm, nhớ giữ sức khỏe cho đàng hoàng.', 'Xong việc chưa, ra đây ngồi nói chuyện chút đi.'] },
                { regex: /(?<!\p{L})(?:thầy giáo|cô giáo|thầy)(?!\p{L})/iu, label: 'Thầy/Cô', reaction: ['Nhắc tới làm nhớ ngay cảm giác bị gọi kiểm tra bài cũ.', 'Ái chà, đừng nói là sắp có deadline hay bài tập mới nhé.'], lines: ['Nhớ nộp bài đúng hạn đấy, đừng để nhắc lần hai!', 'Cả lớp chú ý nghe giảng, đừng thì thầm riêng nữa.'] }
            ];
            const matched = npcCatalog.find(item => item.regex.test(raw));
            if (!matched) return replyText;
            const npcLine = pickNonRepeatingFromRecent(matched.lines, recentAiTexts);
            const mainLead = pickNonRepeatingFromRecent(matched.reaction, recentAiTexts);
            const hasMainText = replyText.trim().length > 0;
            const mainPart = hasMainText ? replyText.trim() : applyPronounsToReply(mainLead, pronouns);
            return `${mainPart}\n\n— **[${matched.label}]:** ${npcLine}`;
        }

        function generateSmartOfflineReply(userText, character, relevantMemories, brainUpdateNotice = null) {
            const recentAiTexts = (character?.messages || [])
                .filter(m => m && m.sender === 'ai' && m.text)
                .slice(-3)
                .map(m => m.text);
            const affVal = typeof character?.affection === 'number' ? character.affection : 0;
            const pronouns = character?.memoryBrain?.pronouns || 'tớ - cậu';
            const tier = character?.dorayakiTier || 1;
            const lower = String(userText || '').toLowerCase().trim();

            let rawResult = '';

            // Quy tắc 4: Giữ nguyên vai khi người dùng hỏi lạc đề / thử thách / giọng trợ lý
            const isOutOfCharacterAsk = /(có phải ai|là bot|là ai à|chatgpt|gemini|openai|mô hình ngôn ngữ|viết code|làm hộ|giải toán|dịch giúp|tóm tắt giúp|hướng dẫn chi tiết)/i.test(lower);
            // Quy tắc 3: Xử lý khoảng lặng / đổi chủ đề đột ngột / quay xe
            const isTopicSwitch = /(thôi bỏ đi|đổi chủ đề|chuyện khác đi|quay xe|mà thôi|à quên|nhắc mới nhớ|tự nhiên nhớ ra|bỏ qua đi)/i.test(lower);

            if (isOutOfCharacterAsk) {
                const stayInCharPool = [
                    '*nhướn mày khó hiểu* Hả? Tự nhiên bắt tớ làm mấy chuyện khô khan kiểu đó làm gì. Nói chuyện bình thường với tớ đi nào.',
                    '*bật cười* Cậu nghĩ tớ là cái máy tổng đài hay gì vậy? Tớ không rảnh làm trợ lý đâu, có chuyện gì thì cứ kể thẳng ra đi.',
                    '*nghiêng đầu lườm nhẹ* Ơ kìa, đang yên đang lành lại lôi mấy thứ lạc quẻ ra thử tớ à? Thôi quay lại chuyện của hai đứa đi.'
                ];
                rawResult = applyPronounsToReply(pickNonRepeatingFromRecent(stayInCharPool, recentAiTexts), pronouns);
            } else if (isTopicSwitch) {
                const switchPool = [
                    '*chớp mắt* Ơ quay xe nhanh vậy luôn á? Được thôi, thế rốt cuộc chuyện mới cậu muốn nói là gì đây?',
                    '*bật cười nhẹ* Vừa nãy còn đang dở mà đổi gu cái rụp rồi. Thôi chiều cậu đó, kể nghe coi có gì mới nào.',
                    '*nhún vai* Rồi rồi, bỏ qua chuyện cũ vậy. Tối nay cậu có định làm gì vui không?'
                ];
                rawResult = applyPronounsToReply(pickNonRepeatingFromRecent(switchPool, recentAiTexts), pronouns);
            } else {
                rawResult = _generateSmartOfflineReplyCore(userText, character, relevantMemories, brainUpdateNotice);
            }

            const tieredResult = expandOfflineReplyByTier(rawResult, character, userText, relevantMemories, affVal, pronouns, tier);
            const withNpc = detectAndAppendNpcInterjection(tieredResult, userText, character, pronouns, recentAiTexts);
            const formatted = formatReplyBeats(withNpc);
            return appendOfflineInnerThought(formatted, character, userText, affVal, pronouns);
        }

        function _generateSmartOfflineReplyCore(userText, character, relevantMemories, brainUpdateNotice = null) {
            ensureCharacterBrainDefaults(character);
            const pronouns = character.memoryBrain.pronouns || 'tớ - cậu';
            const lower = userText.toLowerCase();
            const mentionsOtherPerson = /\b(ai đó|người khác|bạn khác|crush|người cũ|đồng nghiệp|anh ấy|cô ấy|hắn|nó|đi chơi với|nhắn với)\b/i.test(lower);
            const mentionsLeaving = /\b(đi ngủ|bận|đi đây|rời đi|im lặng|mệt|chán|không sao|ổn)\b/i.test(lower);

            let rawReply = '';

            const affVal = typeof character.affection === 'number' ? character.affection : 0;
            const lastAiMsg = [...(character.messages || [])].reverse().find(m => m.sender === 'ai');
            const lastAiText = lastAiMsg ? lastAiMsg.text : '';

            if (brainUpdateNotice && /xưng hô/i.test(brainUpdateNotice)) {
                rawReply = `<khẽ gật đầu> Được thôi, từ giờ sẽ xưng "${pronouns}" nhé.`;
                return applyPronounsToReply(rawReply, pronouns);
            }

            if (affVal < 0) {
                const hostilePool = [
                    '<nhíu mày lùi lại, ánh mắt đầy đề phòng> Cậu đang nói chuyện kiểu gì thế? Đừng tưởng tớ dễ bỏ qua cho thái độ vừa rồi.',
                    '<khoanh tay nhìn lạnh tanh> Nếu cậu chỉ định nói mấy lời khó nghe hay gây sự ngay trước mặt thì tự giải quyết đi. Tớ không rảnh chịu đựng.',
                    '<thở hắt ra bực bội> Cậu tự xem lại cách cư xử của mình đi. Mối quan hệ đang âm điểm rồi đấy, đừng làm mọi thứ tệ hơn.'
                ];
                rawReply = pickNonRepeatingLine(hostilePool, lastAiText);
                return applyPronounsToReply(rawReply, pronouns);
            }

            const specificScenario = matchKeywordScenario(userText, character);
            if (specificScenario && !specificScenario.isFallback && Array.isArray(specificScenario.cau_tra_loi_mau) && specificScenario.cau_tra_loi_mau.length > 0) {
                rawReply = pickNonRepeatingLine(specificScenario.cau_tra_loi_mau, lastAiText);
                return applyPronounsToReply(rawReply, pronouns);
            }

            const customActList = (character.memoryBrain.actionPatterns || '')
                .split(',')
                .map(s => s.replace(/^[<*]|[*>]$/g, '').trim())
                .filter(Boolean);
            const charCustomAct = customActList.length > 0
                ? `*${customActList[Math.floor(Math.random() * customActList.length)]}*`
                : null;

            const isShortOrTeasing = lower.length <= 16 || /^(uk|ok|oki|ừ|ừa|ờ|ừm|à|kệ|hả|gì|sao|xàm|đùa|trêu|haha|hehe|hihi|lêu|ghê|kinh|tỉnh|nhầm|ko|không|im|thì)/i.test(lower);
            if (isShortOrTeasing && affVal >= 0) {
                let banterPool;
                if (/^(uk|ok|oki|ừ|ừa|ờ|ừm|được|rồi)\b/i.test(lower)) {
                    banterPool = [
                        `${charCustomAct || '*gật nhẹ đầu*'} Ừa, thế giờ cậu tính làm gì tiếp đây?`,
                        `${charCustomAct || '*nhìn sang, giọng nhẹ tênh*'} Nghe gọn thế, nay có chuyện gì kể tớ nghe xem.`,
                        `${charCustomAct || '*khẽ cười*'} Được rồi, tớ nhớ mà. Cậu cứ thoải mái đi.`
                    ];
                } else if (/^(ko|không|k|khum|no|hông)\b/i.test(lower)) {
                    banterPool = [
                        `${charCustomAct || '*nhún nhẹ vai*'} Không thì thôi, mặt gì mà tỉnh bơ thế.`,
                        `${charCustomAct || '*liếc nhẹ sang*'} Thôi không ép đâu, lúc nào muốn nói thì nói với tớ.`,
                        `${charCustomAct || '*khẽ bật cười*'} Nhanh gọn ghê, thế rốt cuộc cậu đang nghĩ gì vậy?`
                    ];
                } else if (/^(haha|hehe|hihi|kkk|hì)/i.test(lower)) {
                    banterPool = [
                        `${charCustomAct || '*nhướn mày cười theo*'} Cười gì mà khoái chí thế, chia sẻ xem nào?`,
                        `${charCustomAct || '*nghiêng đầu nhìn*'} Tự nhiên cười tủm tỉm một mình vậy, đang vui chuyện gì à?`
                    ];
                } else {
                    banterPool = [
                        `${charCustomAct || '*nghiêng đầu nhìn sang*'} Sao thế, nay tâm trạng cậu thế nào rồi?`,
                        `${charCustomAct || '*khẽ cười nhẹ*'} Nay rảnh không, nói chuyện phiếm với tớ một lúc đi.`,
                        `${charCustomAct || '*chống cằm nhìn thẳng*'} Rồi sao nữa, đang định nói gì với tớ đây?`
                    ];
                }
                rawReply = pickNonRepeatingLine(banterPool, lastAiText);
                return applyPronounsToReply(rawReply, pronouns);
            }

            if (affVal >= 0 && affVal < 40 && !/mệt|buồn|ngủ|chán|ăn|uống|làm gì/i.test(lower)) {
                const casualPool = [
                    `${charCustomAct || '*khẽ cười nhẹ*'} Nghe cậu nói vậy tự nhiên thấy cũng hợp gu nói chuyện đấy, kể thêm đi`,
                    `${charCustomAct || '*nhìn sang với vẻ tò mò*'} Cậu lúc nào cũng nói chuyện thẳng thắn kiểu này à?`,
                    `${charCustomAct || '*gật nhẹ đầu*'} Rồi sao nữa, đang định dẫn chuyện đi đâu đây nào?`
                ];
                rawReply = pickNonRepeatingLine(casualPool, lastAiText);
                return applyPronounsToReply(rawReply, pronouns);
            }

            if (relevantMemories.length > 0) {
                const mem = relevantMemories[0];
                if (character.vibe === 'jealous') {
                    rawReply = `*nhíu mày, ánh mắt lướt nhanh qua từng chữ rồi khóa chặt lấy cậu* Nhắc tới chuyện này làm gì? Chẳng phải tớ đã để ý chuyện "${mem.fact}" rồi sao — đừng hòng đánh trống lảng trước mặt tớ.`;
                } else if (character.vibe === 'twisted') {
                    rawReply = `<nhếch môi cười nhạt> Chuyện "${mem.fact}" cậu tự kể ra còn chưa ráo mực, giờ lại nhắc lại để thử phản ứng của tớ à? Khôn khéo gớm nhỉ.`;
                } else if (character.vibe === 'goofy') {
                    rawReply = `*gãi đầu ngơ ngác một giây rồi vỗ tay bôm bốp* Àaa! Vụ "${mem.fact}" nè! Đầu tớ đôi khi lag thật nhưng chuyện này tớ nhớ mà!`;
                } else if (character.id === 'char_rin') {
                    rawReply = `*chớp mắt tự hào, hất nhẹ mái tóc* Hứ, chuyện "${mem.fact}" thì em vẫn để ý mà! Anh hỏi vậy là có ý gì hả?`;
                } else if (character.id === 'char_photham') {
                    rawReply = `*khẽ nhếch môi cười, ánh mắt sâu thẳm nhìn em* Chuyện "${mem.fact}" anh vẫn nhớ rõ. Em định nói tiếp điều gì nào?`;
                } else {
                    rawReply = `*mỉm cười dịu dàng* Nhắc tới "${mem.fact}" làm tớ nhớ lại ngay. Cậu đang nghĩ gì về chuyện này thế?`;
                }
                return applyPronounsToReply(rawReply, pronouns);
            }

            if (character.vibe === 'jealous') {
                if (mentionsOtherPerson) {
                    const jealousReplies = [
                        '*sắc mặt lập tức trầm xuống, ánh mắt lạnh lẽo lướt qua từng chữ* Nhắc tới người khác làm gì? Cậu đang muốn chọc tớ ghen hay cố tình so sánh đấy?',
                        '*thở hắt ra một hơi đầy chiếm hữu, giọng ép thấp* Trước mặt tớ mà cậu còn nhắc tới người ta được à? Lại đây, giải thích cho tớ nghe mối quan hệ đó là thế nào.'
                    ];
                    rawReply = pickNonRepeatingLine(jealousReplies, lastAiText);
                } else {
                    const blJealousPool = [
                        '*áp sát lại gần, bàn tay khẽ giữ lấy cổ tay cậu* Cậu vừa đi đâu? Mới gặp ai về mà trông bận rộn thế? Đừng để tớ phải hỏi lần thứ hai...',
                        '*nhìn chằm chằm cậu không chớp, giọng mang theo chút ghen ngầm* Đừng cười với người khác như thế trước mặt tớ. Nụ cười của cậu... chỉ hợp khi dành cho tớ thôi.',
                        '*khẽ cau mày, giọng vừa áp đảo vừa lo lắng* Trả lời tớ chậm mất mấy nhịp rồi đấy. Cậu có đang giấu tớ chuyện gì không?'
                    ];
                    rawReply = pickNonRepeatingLine(blJealousPool, lastAiText);
                }
                return applyPronounsToReply(rawReply, pronouns);
            }

            if (character.vibe === 'twisted') {
                const isHostileOrSarcastic = /chán|phiền|ghét|kệ|cút|im|điên|khùng|xàm|vớ vẩn|nhảm|cọc|bực|làm sao/i.test(lower) || lower.length <= 10;
                if (isHostileOrSarcastic) {
                    const sharpCounterPool = [
                        '<nhếch môi cười nhạt, khoanh tay tựa lưng> Gắt lên thế là trúng tim đen rồi đúng không? Nếu thấy phiền thật thì cậu đã tắt máy từ nãy chứ chẳng rảnh ngồi gõ lại từng chữ với tớ đâu.',
                        '<nghiêng đầu nhìn thẳng, giọng lạnh tanh> Cậu đang cố tỏ ra chán ghét để tớ tự rút lui à? Tiếc quá, trò đẩy người khác ra xa kiểu đó với tớ vô dụng lắm.',
                        '<gõ nhẹ ngón tay lên bàn> Nói chuyện cộc lốc thế chắc thấy mình ngầu lắm nhỉ? Hay thực ra là đang chột dạ nên mới phải dựng gai lên phòng thủ?',
                        '<cười khẩy một tiếng> Tự cậu mở cửa cho tớ bước vào, giờ lại quay ra làm bộ khó chịu. Rốt cuộc là cậu ghét tớ, hay đang ghét chính bản thân mình vì không dứt ra được?'
                    ];
                    rawReply = sharpCounterPool[Math.floor(Math.random() * sharpCounterPool.length)];
                } else if (mentionsLeaving || /ổn|không sao|bình thường/i.test(lower)) {
                    const twistedLeaveReplies = [
                        '<nhìn thẳng vào mắt, giọng mỉa mai nhẹ> "Không sao" của cậu nghe giả tạo thật đấy. Cứ nói thẳng là cậu đang muốn né tớ cho xong, việc gì phải diễn vai người tử tế?',
                        '<chống cằm, ánh mắt sắc lạnh> Định viện cớ bận rồi lặn mất tăm à? Nếu muốn chạy thì chạy cho dứt khoát, đừng quăng cho tớ mấy câu lấp lửng rẻ tiền.'
                    ];
                    rawReply = twistedLeaveReplies[Math.floor(Math.random() * twistedLeaveReplies.length)];
                } else {
                    const blTwistedPool = [
                        '<nhếch nhẹ khóe môi, ánh mắt đầy tính toán> Cậu nói câu đó là thật lòng, hay chỉ đang thử xem tớ sẽ phản ứng thế nào để nắm thóp?',
                        '<tựa lưng ra sau, giọng điềm nhiên nhưng xoáy sâu> Đừng nói mấy lời nghe có vẻ vô hại nữa. Ở cạnh tớ lâu như vậy, cậu thừa biết không ai cho không ai cái gì mà.',
                        '<cười nhạt, ngón tay xoay nhẹ chiếc nhẫn> Thú vị đấy. Cậu càng cố tỏ ra bình tĩnh, mấy khe hở trong lời nói của cậu lại càng lộ rõ hơn.'
                    ];
                    rawReply = blTwistedPool[Math.floor(Math.random() * blTwistedPool.length)];
                }
                return applyPronounsToReply(rawReply, pronouns);
            }

            if (character.vibe === 'goofy') {
                const blGoofyPool = [
                    '*ơ một tiếng rồi làm rớt luôn chiếc điện thoại lên gối, vội nhặt lên* Ơ... tớ vừa làm đổ ly nước rồi, não tớ chắc cũng chập mạch vì cậu luôn rồi á! Cậu nói lại lần nữa được không?',
                    '*gãi đầu sột soạt, mặt đỏ bừng như trái cà chua* Khoan đã, câu này nghĩa là sao ta? Thôi kệ, tớ không hiểu sâu xa đâu, tớ chỉ biết tớ thương cậu là được!',
                    '*ngơ ngác chớp mắt vài cái rồi cười toe toét* Tớ định nói câu ngầu ngầu cho oai mà tự vấp vào chữ mất rồi... Thôi cậu dỗ tớ một cái đi, tớ ngoan liền!'
                ];
                rawReply = pickNonRepeatingLine(blGoofyPool, lastAiText);
                return applyPronounsToReply(rawReply, pronouns);
            }

            if (character.id === 'char_rin') {
                return '*khoanh tay quay mặt đi, má hơi ửng hồng* Hứ, nói chuyện như vậy là sao hả? Nhưng mà... kể tiếp đi, em cũng hơi tò mò thật đấy!';
            }
            if (character.id === 'char_photham') {
                return '*đưa tay vén nhẹ lọn tóc của bạn, giọng trầm ấm* Ở bên cạnh anh, em cứ thoải mái chia sẻ mọi suy nghĩ của mình. Anh luôn nghe.';
            }
            if (character.id === 'char_linhdan') {
                rawReply = '*nhấp một ngụm trà ấm* Nghe cậu kể chuyện cuốn thật đấy, kể tiếp cho tớ nghe đi';
                return applyPronounsToReply(rawReply, pronouns);
            }

            const matchedSc = matchKeywordScenario(userText, character);
            if (matchedSc && Array.isArray(matchedSc.cau_tra_loi_mau) && matchedSc.cau_tra_loi_mau.length > 0) {
                rawReply = pickNonRepeatingLine(matchedSc.cau_tra_loi_mau, lastAiText);
                return applyPronounsToReply(rawReply, pronouns);
            }

            const customActs = (character.memoryBrain.actionPatterns || '')
                .split(',')
                .map(s => s.trim())
                .filter(Boolean);
            const pickedActRaw = customActs.length > 0
                ? customActs[Math.floor(Math.random() * customActs.length)].replace(/^[<*]|[*>]$/g, '').trim()
                : (character.memoryBrain.roleplayLevel === 'mature18' ? 'nhìn thẳng đầy cuốn hút' : 'nhún vai nhẹ');
            const pickedAct = `*${pickedActRaw}*`;

            if (character.memoryBrain.roleplayLevel === 'mature18') {
                rawReply = `${pickedAct} tớ vẫn đang nghe cậu nói đây, kể tiếp đi nào`;
            } else if ((character.dorayakiTier || 1) >= 2) {
                rawReply = `${pickedAct} nghe giọng cậu nay có vẻ đang giấu chuyện gì đúng không, nói thật tớ nghe coi`;
            } else {
                rawReply = `${pickedAct} ừm tớ nghe nè, nay có chuyện gì kể tiếp đi`;
            }
            return applyPronounsToReply(rawReply, pronouns);
        }

        // =========================================================================
        // 6. XỬ LÝ GỬI TIN NHẮN & HIỂN THỊ GIAO DIỆN PHÒNG CHAT
        // =========================================================================
        async function handleSendMessage(e) {
            if (e) e.preventDefault();
            const input = document.getElementById('message-input');
            const text = input.value.trim();
            if (!text) return;

            const safetyError = checkSafetyViolation(text);
            if (safetyError) {
                showToast('⛔ ' + safetyError, 'warning');
                return;
            }

            if (!isUserAuthenticated()) {
                openAuthModal();
                return;
            }
            const char = getActiveChar();
            const tierCost = (char && typeof char.dorayakiTier === 'number' && char.dorayakiTier > 0) ? char.dorayakiTier : 1;
            const currentBal = typeof appState.dorayakiCount === 'number' ? appState.dorayakiCount : 0;
            if (currentBal < tierCost) {
                showToast(`Không đủ Dorayaki (gói đang chọn cần ${tierCost} Dorayaki, hiện còn ${currentBal}). Hãy vào Hồ sơ → Dorayaki để nhận thêm hoặc chọn gói thấp hơn!`, 'warning');
                return;
            }
            ensureCharacterBrainDefaults(char);
            input.value = '';
            input.style.height = 'auto';

            const emotionEval = evaluateEmotionDelta(text, char);
            const prevAff = typeof char.affection === 'number' ? char.affection : 0;
            const nextAff = Math.max(-100, Math.min(200, prevAff + emotionEval.delta));
            const actualDelta = nextAff - prevAff;
            char.affection = nextAff;
            char.lastDelta = actualDelta;

            const userMsgObj = {
                id: 'msg_' + Date.now(),
                sender: 'user',
                text: text,
                timestamp: getCurrentTime(),
                affectionDelta: actualDelta
            };
            char.messages.push(userMsgObj);

            const brainUpdateNotice = analyzeAndUpdateMemoryBrain(text, char);
            const newlyLearned = analyzeAndLearnNewMemory(text, char);
            const relevantMemories = retrieveRelevantMemories(text, char, newlyLearned ? newlyLearned.id : null);

            saveAppState();
            renderMessages();
            updateHeaderUI();

            const typingEl = document.getElementById('typing-indicator');
            document.getElementById('typing-name').textContent = char.name;
            typingEl.classList.remove('hidden');
            scrollToBottom();

            let aiReplyText = '';
            try {
                aiReplyText = await generateAIResponse(text, char, relevantMemories, brainUpdateNotice);
            } catch (err) {
                typingEl.classList.add('hidden');
                // Hoàn tác an toàn: không trừ xu và khôi phục lại nội dung người dùng vừa gõ
                char.messages = char.messages.filter(m => m.id !== userMsgObj.id);
                char.affection = prevAff;
                input.value = text;
                saveAppState();
                renderMessages();
                updateHeaderUI();
                showToast('Không gửi được tin nhắn, chưa trừ Dorayaki. Vui lòng thử lại!', 'warning');
                return;
            }
            typingEl.classList.add('hidden');

            // Chỉ trừ xu sau khi có phản hồi thành công
            appState.dorayakiCount = Math.max(0, (typeof appState.dorayakiCount === 'number' ? appState.dorayakiCount : 0) - tierCost);
            updateDorayakiBadges();
            syncUserProfileToFirestore();

            if (char.messages.length > 24 && char.messages.length % 6 === 0) {
                updateCharacterStorySummary(char);
            }

            char.messages.push({
                id: 'msg_' + (Date.now() + 1),
                sender: 'ai',
                text: aiReplyText,
                timestamp: getCurrentTime(),
                usedMemory: relevantMemories.length > 0 ? relevantMemories[0].keyword : null
            });
            saveAppState();
            syncChatToFirestore(char);
            updateChatsNavBadge();
            renderMessages();
            renderSidebarCharacters();
        }

        function handleInputKeydown(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
            }
            setTimeout(() => {
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px';
            }, 0);
        }

        function toggleActionHelper() {
            const bar = document.getElementById('action-helper-bar');
            if (!bar) return;
            bar.classList.toggle('hidden');
            const input = document.getElementById('message-input');
            if (input) input.focus();
        }

        function insertActionTemplate() {
            const input = document.getElementById('message-input');
            if (!input) return;
            const start = input.selectionStart ?? input.value.length;
            const end = input.selectionEnd ?? input.value.length;
            const before = input.value.slice(0, start);
            const after = input.value.slice(end);
            const selected = input.value.slice(start, end);
            const insertText = selected ? `<${selected}>` : '<>';
            input.value = before + insertText + after;
            const caretPos = selected ? before.length + insertText.length : before.length + 1;
            input.focus();
            input.setSelectionRange(caretPos, caretPos);
        }

        function insertAction(actionStr) {
            const input = document.getElementById('message-input');
            if (!input) return;
            const start = input.selectionStart ?? input.value.length;
            const end = input.selectionEnd ?? input.value.length;
            input.value = input.value.slice(0, start) + actionStr + input.value.slice(end);
            const pos = start + actionStr.length;
            input.focus();
            input.setSelectionRange(pos, pos);
        }

        function sendQuickPrompt(promptText) {
            const input = document.getElementById('message-input');
            input.value = promptText;
            handleSendMessage();
        }

        function renderQuickSuggestions() {
            const bar = document.getElementById('quick-suggestions-bar');
            if (bar) {
                bar.innerHTML = '';
                bar.classList.add('hidden');
            }
        }

        function formatMessageText(text) {
            const escaped = text
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;");
            return escaped
                .replace(/\n?\[\s*Suy nghĩ(?:\s*thầm)?\s*:\s*([^\]]+)\]/gi, '<span class="inner-thought-box">💭 $1</span>')
                .replace(/\*\*([^*\n]+)\*\*/g, '<strong class="font-semibold text-pink-200">$1</strong>')
                .replace(/\*([^*\n]+)\*/g, '<span class="action-text">*$1*</span>')
                .replace(/&lt;([^&]+?)&gt;/g, '<span class="action-text">&lt;$1&gt;</span>')
                .replace(/\n/g, '<br>');
        }

        function renderMessages() {
            const container = document.getElementById('chat-messages');
            const char = getActiveChar();
            ensureCharacterBrainDefaults(char);
            const aff = (typeof char.affection === 'number' ? char.affection : 0);
            container.innerHTML = '';

            const introBanner = document.createElement('div');
            introBanner.className = 'flex flex-col items-center text-center my-4 p-4 rounded-3xl glass-light max-w-md mx-auto space-y-2';
            introBanner.innerHTML = `
                ${createAffectionRingHTML(char.avatar, aff, 68, 3.4)}
                <h4 class="font-display font-bold text-white text-sm">${escapeHtml(char.name)}</h4>
                <p class="text-xs text-pink-300">${escapeHtmlSafe(char.tagline)}</p>

                <div class="w-48">${createAffectionBarHTML(aff, true)}</div>
                <p class="text-[11px] text-gray-400 pt-1">Cuộc trò chuyện riêng với ${escapeHtml(char.name)}.</p>
            `;
            container.appendChild(introBanner);

            char.messages.forEach(msg => {
                const isUser = msg.sender === 'user';
                const row = document.createElement('div');
                row.className = `flex items-end gap-2.5 msg-anim ${isUser ? 'justify-end' : 'justify-start'}`;

                const safeUserAvatar = escapeHtmlSafe(sanitizeSafeUrl(appState.user.avatar, true) || 'https://placehold.co/100x100/1f2937/f472b6?text=U');
                const safeCharAvatar = escapeHtmlSafe(sanitizeSafeUrl(char.avatar, true) || 'https://placehold.co/100x100/1f2937/f472b6?text=AI');
                const avatarHtml = isUser
                    ? `<img src="${safeUserAvatar}" onerror="this.onerror=null;this.src='https://placehold.co/100x100/1f2937/f472b6?text=U'" class="w-8 h-8 rounded-full object-cover border border-pink-400/50 shrink-0 mb-1">`
                    : `<img src="${safeCharAvatar}" onerror="this.onerror=null;this.src='https://placehold.co/100x100/1f2937/f472b6?text=AI'" class="w-8 h-8 rounded-full object-cover border border-purple-400/50 shrink-0 mb-1">`;

                const memoryBadgeHtml = '';

                let deltaBadgeHtml = '';
                if (isUser && typeof msg.affectionDelta === 'number' && msg.affectionDelta !== 0) {
                    const isPos = msg.affectionDelta > 0;
                    const sign = isPos ? `+${msg.affectionDelta}%` : `${msg.affectionDelta}%`;
                    deltaBadgeHtml = `<span class="ml-1.5 px-1.5 py-0.2 rounded text-[10px] font-bold ${isPos ? 'bg-pink-500/20 text-pink-300' : 'bg-rose-500/20 text-rose-300'}">${sign}</span>`;
                }

                const bubbleClass = isUser
                    ? 'user-bubble bg-gradient-to-br from-pink-600 to-purple-600 text-white rounded-2xl rounded-br-sm shadow-lg shadow-pink-500/15'
                    : 'glass text-gray-100 rounded-2xl rounded-bl-sm shadow-lg shadow-black/25 border border-white/10';

                row.innerHTML = `
                    ${!isUser ? avatarHtml : ''}
                    <div class="max-w-[82%] sm:max-w-[70%] flex flex-col ${isUser ? 'items-end' : 'items-start'}">
                        <div class="px-4 py-3 text-sm leading-relaxed ${bubbleClass}">
                            ${memoryBadgeHtml}
                            ${formatMessageText(msg.text)}
                        </div>
                        <span class="text-[10px] text-gray-400 mt-1 px-1 flex items-center">${escapeHtmlSafe(msg.timestamp || '')}${deltaBadgeHtml}</span>
                    </div>
                    ${isUser ? avatarHtml : ''}
                `;
                container.appendChild(row);
            });

            scrollToBottom();
        }

        function scrollToBottom() {
            const container = document.getElementById('chat-messages');
            setTimeout(() => {
                container.scrollTop = container.scrollHeight;
            }, 40);
        }

        // =========================================================================
        // 7. QUẢN LÝ SIDEBAR & HEADER TRONG PHÒNG CHAT
        // =========================================================================
        function renderSidebarCharacters() {
            const list = document.getElementById('character-list');
            list.innerHTML = '';

            appState.characters.forEach(char => {
                const isActive = char.id === appState.activeCharId;
                const aff = (typeof char.affection === 'number' ? char.affection : 0);
                const lastMsg = char.messages && char.messages.length > 0
                    ? char.messages[char.messages.length - 1].text.replace(/\*[^*]+\*/g, '').trim()
                    : char.tagline;

                const item = document.createElement('div');
                item.onclick = () => selectCharacter(char.id);
                item.className = `p-3 rounded-2xl cursor-pointer transition flex items-center gap-3 border ${
                    isActive
                        ? 'bg-gradient-to-r from-pink-500/20 to-purple-500/15 border-pink-500/40 shadow-md'
                        : 'bg-white/[0.02] hover:bg-white/[0.06] border-transparent'
                }`;

                item.innerHTML = `
                    <div class="relative shrink-0">
                        ${createAffectionRingHTML(char.avatar, aff, 52, 2.8)}
                        <span class="absolute bottom-0.5 right-0.5 w-2.5 h-2.5 bg-emerald-400 border-2 border-[#14161f] rounded-full"></span>
                    </div>
                    <div class="min-w-0 flex-1 space-y-1">
                        <div class="flex items-center justify-between gap-1">
                            <h4 class="font-display font-semibold text-sm text-white truncate">${escapeHtml(char.name)}</h4>
                            <span class="text-[10px] text-pink-400 font-bold shrink-0"><i class="fa-solid fa-heart text-[9px]"></i> ${aff}%</span>
                        </div>
                        ${createAffectionBarHTML(aff, true)}
                        <p class="text-xs text-gray-400 truncate">${escapeHtmlSafe(lastMsg || char.tagline)}</p>
                        <div class="flex items-center gap-1.5 pt-0.5">
                            ${char.isBL ? `<span class="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500/15 text-cyan-200 border border-cyan-400/25">BL</span>` : ''}
                            
                        </div>
                    </div>
                `;
                list.appendChild(item);
            });

            document.getElementById('sidebar-user-avatar').src = appState.user.avatar;
            document.getElementById('sidebar-user-name').textContent = appState.user.name;
        }

        function selectCharacter(charId) {
            appState.activeCharId = charId;
            saveAppState();
            updateHeaderUI();
            renderSidebarCharacters();
            renderMessages();

            const sidebar = document.getElementById('sidebar');
            if (!sidebar.classList.contains('-translate-x-full') && window.innerWidth < 768) {
                toggleSidebar();
            }
        }

        function updateHeaderUI() {
            const char = getActiveChar();
            ensureCharacterBrainDefaults(char);
            const aff = (typeof char.affection === 'number' ? char.affection : 0);
            const theme = getAffectionTheme(aff);

            document.getElementById('header-avatar-ring-wrap').innerHTML = createAffectionRingHTML(char.avatar, aff, 48, 3);
            document.getElementById('header-char-name').textContent = char.name;
            document.getElementById('header-char-status').textContent = `${theme.label}`;
            document.getElementById('header-affection-val').textContent = aff;
            document.getElementById('header-affection-badge').className = `px-2 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${theme.badgeBg}`;
            document.getElementById('header-affection-bar-wrap').innerHTML = createAffectionBarHTML(aff, true);

            const deltaEl = document.getElementById('header-affection-delta');
            if (typeof char.lastDelta === 'number' && char.lastDelta !== 0) {
                const isPos = char.lastDelta > 0;
                deltaEl.textContent = isPos ? `+${char.lastDelta}%` : `${char.lastDelta}%`;
                deltaEl.className = `px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${isPos ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35' : 'bg-rose-500/20 text-rose-300 border border-rose-400/35'}`;
                deltaEl.classList.remove('hidden');
            } else {
                deltaEl.classList.add('hidden');
            }

            const vibeBadge = document.getElementById('header-vibe-tag');
            if (char.vibeLabel) {
                vibeBadge.textContent = char.vibeLabel;
                vibeBadge.classList.remove('hidden');
            } else {
                vibeBadge.classList.add('hidden');
            }

            renderQuickSuggestions(char);
            updateMemoryBadge();
            applyCharacterWallpaper();
        }

        function updateMemoryBadge() {
            return getActiveChar()?.memories?.length || 0;
        }

        function applyCharacterWallpaper() {
            const char = getActiveChar();
            const wpLayer = document.getElementById('chat-wallpaper-layer');
            const wpOverlay = document.getElementById('chat-wallpaper-overlay');
            const safeWp = escapeCssUrl(char.wallpaper);
            wpLayer.style.backgroundImage = safeWp ? `url("${safeWp}")` : 'none';
            const dim = char.wallpaperDim !== undefined ? char.wallpaperDim : 78;
            wpOverlay.style.opacity = (dim / 100).toFixed(2);
        }

        // =========================================================================
        // 8. CÁC MODAL: SỔ TỪ KHÓA (ai_keywords), BỘ NÃO GHI NHỚ (ai_memory), HỒ SƠ
        // =========================================================================
        function openMemoryModal() {
            const char = getActiveChar();
            document.getElementById('mem-modal-char-name').textContent = char.name;
            renderMemoryList();
            openModal('memory-modal');
        }

                function escapeHtml(str) {
            return String(str == null ? '' : str)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        }

        function renderMemoryList() {
            const char = getActiveChar();
            const container = document.getElementById('memory-list-container');
            container.innerHTML = '';
            if (!char.memories || char.memories.length === 0) {
                container.innerHTML = `
                    <div class="text-center py-8 text-gray-400">
                        <i class="fa-solid fa-book-open text-3xl mb-2 text-purple-400/50"></i>
                        <p class="text-sm">Chưa có từ khóa nào được lưu.</p>
                        <p class="text-xs mt-1">Hãy trò chuyện với ${escapeHtml(char.name)} hoặc thêm thủ công ở trên!</p>
                    </div>
                `;
                return;
            }

            char.memories.forEach(mem => {
                const card = document.createElement('div');
                card.className = 'p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-start justify-between gap-3 hover:border-purple-500/40 transition';
                const kwBadges = (mem.isScenarioJson && Array.isArray(mem.keywords) && mem.keywords.length > 0)
                    ? `<div class="flex flex-wrap gap-1 mt-1.5">${mem.keywords.map(k => `<span class="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-200 text-[10px] border border-cyan-500/25">${escapeHtml(k)}</span>`).join('')}</div>`
                    : '';
                const sampleListHtml = (Array.isArray(mem.sampleReplies) && mem.sampleReplies.length > 0)
                    ? `<ul class="mt-2 space-y-1 text-xs text-gray-400 list-disc list-inside">${mem.sampleReplies.map(s => `<li>${escapeHtml(s)}</li>`).join('')}</ul>`
                    : '';
                card.innerHTML = `
                    <div class="min-w-0 flex-1">
                        <div class="flex items-center gap-2 mb-1">
                            <span class="px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 text-[11px] font-semibold border border-purple-500/30">${escapeHtml(mem.keyword)}</span>
                            ${mem.mucDo ? `<span class="px-1.5 py-0.5 rounded bg-pink-500/15 text-pink-300 text-[10px] border border-pink-500/25">${escapeHtml(mem.mucDo)}</span>` : ''}
                            ${mem.isScenarioJson ? '<span class="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] border border-emerald-500/25">JSON</span>' : ''}
                            <span class="text-[10px] text-gray-500">${escapeHtml(mem.date || '')}</span>
                        </div>
                        <p class="text-sm text-gray-200">${escapeHtml(mem.fact)}</p>
                        ${kwBadges}
                        ${sampleListHtml}
                    </div>
                    <button type="button" onclick="deleteMemory('${mem.id}')" class="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition shrink-0" title="Xóa từ khóa này">
                        <i class="fa-solid fa-trash-can text-xs"></i>
                    </button>
                `;
                container.appendChild(card);
            });
        }

        function toggleScenarioJsonBox() {
            const box = document.getElementById('scenario-json-box');
            if (box) box.classList.toggle('hidden');
        }

        function fillSampleScenarioJson() {
            const el = document.getElementById('new-scenario-json');
            if (!el) return;
            el.value = JSON.stringify({
                ma_tinh_huong: "than_mat_cap_do_1",
                muc_do: "nhe_nhang",
                tu_khoa_nhan_dien: ["lại gần", "ôm cái", "nóng quá", "18+", "hôn"],
                cau_tra_loi_noi_giam: [
                    "*nhích lại gần hơn một chút nhưng vẫn giữ khoảng cách, ánh mắt hơi né tránh* Tự nhiên nay bạo miệng thế?",
                    "Nói nhỏ thôi... *khẽ ho nhẹ rồi quay mặt đi chỗ khác* Đừng có mà trêu tui kiểu đó nữa.",
                    "*nheo mắt nhìn* Tính làm gì mà tự nhiên đổi giọng ngọt xớt vậy?"
                ]
            }, null, 2);
        }

        function fillAllIntimacySampleScenariosJson() {
            const el = document.getElementById('new-scenario-json');
            if (!el) return;
            const samples = DEFAULT_SCENARIO_KEYWORDS
                .filter(s => s.muc_do)
                .map(s => ({
                    ma_tinh_huong: s.ma_tinh_huong,
                    muc_do: s.muc_do,
                    tu_khoa_nhan_dien: s.tu_khoa,
                    cau_tra_loi_noi_giam: s.cau_tra_loi_mau
                }));
            el.value = JSON.stringify(samples, null, 2);
        }

        function addScenarioJsonMemory() {
            const el = document.getElementById('new-scenario-json');
            const raw = el ? el.value.trim() : '';
            if (!raw) {
                showToast('Vui lòng dán JSON tình huống trước khi lưu!', 'warning');
                return;
            }
            let parsed = null;
            try {
                parsed = JSON.parse(raw);
            } catch (e) {
                showToast('JSON không hợp lệ, vui lòng kiểm tra lại dấu ngoặc và dấu phẩy!', 'warning');
                return;
            }
            const items = Array.isArray(parsed) ? parsed : [parsed];
            const char = getActiveChar();
            let addedCount = 0;

            for (const item of items) {
                if (!item || typeof item !== 'object') continue;
                const ma = String(item.ma_tinh_huong || '').trim() || 'tinh_huong_' + Date.now();
                const mucDo = String(item.muc_do || '').trim();
                const tuKhoa = Array.isArray(item.tu_khoa_nhan_dien) ? item.tu_khoa_nhan_dien.map(x => String(x).trim()).filter(Boolean) : [];
                const nguCanh = String(item.ghi_chu_ngu_canh || (mucDo ? `Mức độ: ${mucDo}` : '')).trim();
                const rawReplies = Array.isArray(item.danh_sach_cau_tra_loi)
                    ? item.danh_sach_cau_tra_loi
                    : (Array.isArray(item.cau_tra_loi_noi_giam) ? item.cau_tra_loi_noi_giam : []);
                const cauTraLoi = rawReplies.map(x => String(x).trim()).filter(Boolean);

                if (!nguCanh && cauTraLoi.length === 0) continue;
                const safetyError = checkSafetyViolation([ma, mucDo, ...tuKhoa, nguCanh, ...cauTraLoi].join(' '));
                if (safetyError) {
                    showToast('⛔ ' + safetyError, 'warning');
                    return;
                }

                char.memories.unshift({
                    id: 'mem_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
                    keyword: ma,
                    mucDo: mucDo,
                    keywords: tuKhoa.length > 0 ? tuKhoa : extractMemoryKeywords(nguCanh, ma),
                    fact: nguCanh || cauTraLoi[0],
                    sampleReplies: cauTraLoi,
                    isScenarioJson: true,
                    date: new Date().toLocaleDateString('vi-VN')
                });
                addedCount++;
            }

            if (addedCount === 0) {
                showToast('Thiếu trường ghi_chu_ngu_canh hoặc danh_sach_cau_tra_loi / cau_tra_loi_noi_giam trong JSON!', 'warning');
                return;
            }

            el.value = '';
            saveAppState();
            syncCharacterKeywordsToFirestore(char);
            renderMemoryList();
            updateMemoryBadge();
            renderSidebarCharacters();
            showToast(`🧠 Đã lưu ${addedCount} tình huống JSON cho ${char.name}!`, 'memory');
        }

        function addManualMemory() {
            const kwInput = document.getElementById('new-mem-keyword');
            const factInput = document.getElementById('new-mem-fact');
            const keyword = kwInput.value.trim() || 'Ghi chú';
            const fact = factInput.value.trim();

            if (!fact) {
                showToast('Vui lòng nhập nội dung từ khóa cần lưu!', 'warning');
                return;
            }
            const safetyError = checkSafetyViolation(keyword + ' ' + fact);
            if (safetyError) {
                showToast('⛔ ' + safetyError, 'warning');
                return;
            }

            const char = getActiveChar();
            const kwList = extractMemoryKeywords(fact, keyword);
            char.memories.unshift({
                id: 'mem_' + Date.now(),
                keyword: keyword,
                keywords: kwList,
                fact: fact,
                date: new Date().toLocaleDateString('vi-VN')
            });

            kwInput.value = '';
            factInput.value = '';
            saveAppState();
            syncCharacterKeywordsToFirestore(char);
            renderMemoryList();
            updateMemoryBadge();
            renderSidebarCharacters();
            showToast(`🧠 Đã lưu từ khóa mới cho ${char.name}!`, 'memory');
        }

        function deleteMemory(memId) {
            const char = getActiveChar();
            char.memories = char.memories.filter(m => m.id !== memId);
            saveAppState();
            syncCharacterKeywordsToFirestore(char);
            renderMemoryList();
            updateMemoryBadge();
            renderSidebarCharacters();
            showToast('Đã xóa từ khóa khỏi sổ.');
        }

        function updateProfileLikeButtonUI(char) {
            const btn = document.getElementById('profile-like-btn');
            if (!btn || !char) return;
            if (char.liked) {
                btn.innerHTML = '<i class="fa-solid fa-heart mr-1 text-rose-400"></i>Đã thích';
                btn.className = 'px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-400/50 text-xs font-bold transition active:scale-95 shrink-0';
            } else {
                btn.innerHTML = '<i class="fa-regular fa-heart mr-1"></i>Thích';
                btn.className = 'px-3 py-2 rounded-xl bg-white/5 hover:bg-rose-500/20 text-gray-200 border border-white/15 text-xs font-bold transition active:scale-95 shrink-0';
            }
        }

        function toggleLikeFromProfile() {
            const char = getActiveChar();
            if (!char) return;
            toggleLikeCharacter(char.id);
        }

        function updateProfileFollowButtonUI(char) {
            const btn = document.getElementById('profile-follow-btn');
            if (!btn || !char) return;
            if (char.isFollowed) {
                btn.innerHTML = '<i class="fa-solid fa-check mr-1"></i>Đang theo dõi';
                btn.className = 'px-3.5 py-2 rounded-xl bg-white/10 hover:bg-rose-500/20 text-pink-200 border border-pink-400/40 text-xs font-bold transition active:scale-95 shrink-0';
            } else {
                btn.innerHTML = '<i class="fa-solid fa-plus mr-1"></i>Theo dõi';
                btn.className = 'px-3.5 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-bold shadow-md transition active:scale-95 shrink-0';
            }
        }

        function toggleFollowCharacter() {
            const char = getActiveChar();
            if (!char) return;
            if (!Array.isArray(appState.followedCharIds)) appState.followedCharIds = [];
            let delta = 0;
            if (char.isFollowed) {
                char.isFollowed = false;
                delta = -1;
                char.followersCount = Math.max(0, (char.followersCount || 0) - 1);
                appState.followedCharIds = appState.followedCharIds.filter(id => id !== char.id);
            } else {
                char.isFollowed = true;
                delta = 1;
                char.followersCount = (char.followersCount || 0) + 1;
                if (!appState.followedCharIds.includes(char.id)) appState.followedCharIds.push(char.id);
                const activeUid = currentUser?.uid || appState.user?.uid || '';
                if (char.creatorId && char.creatorId !== activeUid && char.creatorId !== 'system_nomonchi' && window.NomonchiFirestore) {
                    window.NomonchiFirestore.sendUserNotification(char.creatorId, {
                        id: 'notif_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                        type: 'follow',
                        title: 'Người theo dõi mới',
                        body: `${appState.user.name || 'Ai đó'} đã bắt đầu theo dõi nhân vật ${char.name} của bạn.`,
                        read: false,
                        createdAt: new Date().toISOString()
                    }).catch(() => {});
                }
            }
            saveAppState();
            syncUserProfileToFirestore();
            if (window.NomonchiFirestore && delta !== 0) {
                window.NomonchiFirestore.incrementCharacterStats(char.id, { followersCount: delta }).catch(() => {});
            }
            document.getElementById('profile-followers-count').textContent = char.followersCount;
            updateProfileFollowButtonUI(char);
        }

        function openCharProfileModal() {
            const char = getActiveChar();
            ensureCharacterBrainDefaults(char);
            const aff = (typeof char.affection === 'number' ? char.affection : 0);
            const theme = getAffectionTheme(aff);

            document.getElementById('profile-cover-img').src = char.cover || 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1000&q=80';
            document.getElementById('profile-avatar-ring-wrap').innerHTML = createAffectionRingHTML(char.avatar, aff, 92, 4, 'border-2 border-[#14161f]');
            document.getElementById('profile-name').textContent = char.name;
            document.getElementById('profile-age-badge').textContent = `${char.age} tuổi`;
            document.getElementById('profile-age-detail').textContent = `${char.age} tuổi`;
            document.getElementById('profile-relationship-detail').textContent = char.relationship || char.memoryBrain?.relationship || char.vibeLabel || 'Tự do';
            document.getElementById('profile-creator-name').textContent = char.creatorName || 'Nomonchi';
            document.getElementById('profile-followers-count').textContent = char.followersCount || 0;
            const likesCountEl = document.getElementById('profile-likes-count');
            if (likesCountEl) likesCountEl.textContent = char.likesCount || 0;
            document.getElementById('profile-chat-count').textContent = char.chatCount || 0;
            updateProfileLikeButtonUI(char);
            updateProfileFollowButtonUI(char);
            const editAppBtn = document.getElementById('profile-edit-appearance-btn');
            if (editAppBtn) editAppBtn.style.display = isCharacterOwner(char) ? 'flex' : 'none';
            document.getElementById('profile-tagline').textContent = char.tagline;
            document.getElementById('profile-personality').textContent = char.personality;
            document.getElementById('profile-affection-text').textContent = `${aff}% • ${theme.label}`;
            document.getElementById('profile-affection-bar-wrap').innerHTML = createAffectionBarHTML(aff, false);

            document.getElementById('profile-tags-wrap').innerHTML = (char.tags || []).map(tag =>
                `<span class="px-2.5 py-1 rounded-full bg-pink-500/15 text-pink-200 border border-pink-500/25 text-xs font-medium">${escapeHtmlSafe(tag)}</span>`
            ).join('');

            const activeUid = currentUser?.uid || appState.user?.uid || '';
            const canDeleteChar = isUserAuthenticated() && activeUid && char.creatorId === activeUid && appState.characters.length > 1;
            const canClearChat = isUserAuthenticated() && activeUid && (!char.chatUserId || char.chatUserId === activeUid);

            const delBtn = document.getElementById('delete-char-btn');
            if (delBtn) delBtn.style.display = canDeleteChar ? 'flex' : 'none';

            const clearBtn = document.getElementById('clear-chat-btn');
            if (clearBtn) clearBtn.style.display = canClearChat ? 'flex' : 'none';

            openModal('profile-modal');
        }

        function openAppearanceModal() {
            closeModal('profile-modal');
            const char = getActiveChar();
            const isOwner = isCharacterOwner(char);
            document.getElementById('input-wallpaper-url').value = char.wallpaper || '';
            document.getElementById('input-cover-url').value = char.cover || '';
            document.getElementById('input-char-avatar-url').value = char.avatar || '';

            const coverSec = document.getElementById('appearance-cover-section');
            const avatarSec = document.getElementById('appearance-avatar-section');
            if (coverSec) coverSec.classList.toggle('hidden', !isOwner);
            if (avatarSec) avatarSec.classList.toggle('hidden', !isOwner);

            const dim = char.wallpaperDim !== undefined ? char.wallpaperDim : 78;
            document.getElementById('wallpaper-dim-slider').value = dim;
            document.getElementById('dim-value-label').textContent = dim + '%';

            openModal('appearance-modal');
        }

        function updateWallpaperDim(val) {
            document.getElementById('dim-value-label').textContent = val + '%';
            const char = getActiveChar();
            char.wallpaperDim = parseInt(val, 10);
            applyCharacterWallpaper();
        }

        function setPresetWallpaper(url) {
            document.getElementById('input-wallpaper-url').value = url;
            const char = getActiveChar();
            char.wallpaper = url;
            applyCharacterWallpaper();
        }

        function handleImageUpload(event, targetType) {
            const file = event.target.files[0];
            if (!file) return;
            const currentChar = getActiveChar();
            const isOwner = isCharacterOwner(currentChar);
            if ((targetType === 'cover' || targetType === 'charAvatar') && !isOwner) {
                showToast('Chỉ người tạo nhân vật mới được chỉnh sửa ảnh bìa và avatar nhân vật.', 'warning');
                return;
            }
            const maxW = targetType === 'wallpaper' ? 760 : 520;
            compressImageToDataURL(file, maxW, 0.72, (dataUrl) => {
                const char = getActiveChar();
                if (targetType === 'wallpaper') {
                    document.getElementById('input-wallpaper-url').value = dataUrl;
                    char.wallpaper = dataUrl;
                    applyCharacterWallpaper();
                } else if (targetType === 'cover' && isCharacterOwner(char)) {
                    document.getElementById('input-cover-url').value = dataUrl;
                    char.cover = dataUrl;
                } else if (targetType === 'charAvatar' && isCharacterOwner(char)) {
                    document.getElementById('input-char-avatar-url').value = dataUrl;
                    char.avatar = dataUrl;
                }
                saveAppState();
                if (isCharacterOwner(char)) {
                    char.imageUpdatedAt = new Date().toISOString();
                    syncCharacterBrainToFirestore(char);
                }
                showToast('📸 Đã nén & lưu ảnh!');
            });
        }

        function saveAppearanceSettings() {
            const char = getActiveChar();
            const isOwner = isCharacterOwner(char);
            const wp = document.getElementById('input-wallpaper-url').value.trim();
            const cover = document.getElementById('input-cover-url').value.trim();
            const avatar = document.getElementById('input-char-avatar-url').value.trim();

            if (wp) {
                const safeWp = sanitizeSafeUrl(wp, true);
                if (!safeWp) {
                    showToast('Đường dẫn hình nền không hợp lệ (chỉ hỗ trợ https://, http:// hoặc ảnh tải lên).', 'warning');
                    return;
                }
                char.wallpaper = safeWp;
            }
            if (isOwner) {
                if (cover) {
                    const safeCover = sanitizeSafeUrl(cover, true);
                    if (!safeCover) {
                        showToast('Đường dẫn ảnh bìa không hợp lệ.', 'warning');
                        return;
                    }
                    char.cover = safeCover;
                }
                if (avatar) {
                    const safeAv = sanitizeSafeUrl(avatar, true);
                    if (!safeAv) {
                        showToast('Đường dẫn ảnh đại diện không hợp lệ.', 'warning');
                        return;
                    }
                    char.avatar = safeAv;
                }
                char.imageUpdatedAt = new Date().toISOString();
                syncCharacterBrainToFirestore(char);
            }
            saveAppState();
            updateHeaderUI();
            renderSidebarCharacters();
            renderHomeCharacters();
            renderChatsTab();
            renderProfileTab();
            renderMessages();
            closeModal('appearance-modal');
            showToast(isOwner ? '✨ Đã lưu hình nền, ảnh bìa & avatar!' : '✨ Đã lưu hình nền khung chat của bạn!');
        }

        let createCharTabStep = 1;

        function switchCreateCharTab(step) {
            createCharTabStep = Math.max(1, Math.min(3, step));
            [1, 2, 3].forEach(n => {
                const panel = document.getElementById(`create-tab-panel-${n}`);
                const btn = document.getElementById(`create-tab-btn-${n}`);
                if (panel) panel.classList.toggle('hidden', n !== createCharTabStep);
                if (btn) {
                    if (n === createCharTabStep) {
                        btn.className = 'px-3.5 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap bg-pink-500/25 text-pink-200 border border-pink-400/50';
                    } else {
                        btn.className = 'px-3.5 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap bg-white/5 text-gray-400 border border-white/10 hover:text-white';
                    }
                }
            });
            const prevBtn = document.getElementById('create-prev-btn');
            const nextBtn = document.getElementById('create-next-btn');
            if (prevBtn) prevBtn.classList.toggle('hidden', createCharTabStep === 1);
            if (nextBtn) nextBtn.classList.toggle('hidden', createCharTabStep === 3);
        }

        function prevCreateCharTab() {
            switchCreateCharTab(createCharTabStep - 1);
        }

        function nextCreateCharTab() {
            if (createCharTabStep === 1) {
                if (!document.getElementById('new-char-name')?.value.trim() || !document.getElementById('new-char-tagline')?.value.trim()) {
                    showToast('Vui lòng nhập Tên nhân vật và Tiểu sử nhân vật trước khi qua bước tiếp!', 'warning');
                    return;
                }
            }
            switchCreateCharTab(createCharTabStep + 1);
        }

        function selectCreateCharGender(gender) {
            const input = document.getElementById('new-char-gender');
            if (input) input.value = gender;
            document.querySelectorAll('.create-gender-btn').forEach(btn => {
                if (btn.dataset.cgender === gender) {
                    btn.className = 'create-gender-btn py-2 rounded-xl bg-pink-500/25 border border-pink-400 text-xs font-semibold text-white transition';
                } else {
                    btn.className = 'create-gender-btn py-2 rounded-xl bg-white/5 border border-white/15 text-xs font-semibold text-gray-300 transition';
                }
            });
        }

        function selectCreateCharVisibility(vis) {
            const input = document.getElementById('new-char-visibility');
            if (input) input.value = vis;
            document.querySelectorAll('.create-vis-btn').forEach(btn => {
                if (btn.dataset.cvis === vis) {
                    btn.className = 'create-vis-btn p-3 rounded-xl bg-cyan-500/20 border border-cyan-400 text-left transition';
                } else {
                    btn.className = 'create-vis-btn p-3 rounded-xl bg-white/5 border border-white/15 text-left transition';
                }
            });
        }

        function updateCreateImgPreview(inputId, previewId) {
            const val = document.getElementById(inputId)?.value.trim();
            const img = document.getElementById(previewId);
            if (img && val) img.src = val;
        }

        function openCreateCharModal() {
            if (!isUserAuthenticated()) {
                openAuthModal();
                return;
            }
            switchCreateCharTab(1);
            openModal('create-char-modal');
        }

        function handleNewCharFileUpload(event, inputId, previewId = null) {
            const file = event.target.files[0];
            if (!file) return;
            const maxDim = inputId === 'new-char-avatar' ? 360 : 520;
            compressImageToDataURL(file, maxDim, 0.68, (dataUrl) => {
                document.getElementById(inputId).value = dataUrl;
                if (previewId) {
                    const img = document.getElementById(previewId);
                    if (img) img.src = dataUrl;
                }
                showToast('📸 Đã nén & chọn ảnh từ máy!');
            });
        }

        async function handleCreateCharacter(e) {
            e.preventDefault();
            const name = document.getElementById('new-char-name').value.trim();
            const rawAge = parseInt(document.getElementById('new-char-age').value || '20', 10);
            const age = isNaN(rawAge) || rawAge < 1 ? 20 : rawAge;
            const selectedGender = document.getElementById('new-char-gender')?.value || 'Nữ';
            const selectedVisibility = document.getElementById('new-char-visibility')?.value || 'public';
            const relationship = document.getElementById('new-char-relationship')?.value.trim() || '';
            const setting = document.getElementById('new-char-setting')?.value.trim() || '';
            const tagsRaw = document.getElementById('new-char-tags').value.trim();
            const tags = tagsRaw ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean).slice(0, 6) : ['Cà phê', 'Trò chuyện'];
            const tagline = document.getElementById('new-char-tagline').value.trim();
            const vibe = document.getElementById('new-char-vibe').value;
            const rawAff = parseInt(document.getElementById('new-char-affection').value || '0', 10);
            const affection = Math.max(-100, Math.min(200, isNaN(rawAff) ? 0 : rawAff));
            const personality = document.getElementById('new-char-personality').value.trim();
            if (!name || !tagline) {
                switchCreateCharTab(1);
                showToast('Vui lòng nhập Tên nhân vật và Tiểu sử nhân vật ở Tab 1!', 'warning');
                return;
            }
            if (!personality) {
                switchCreateCharTab(2);
                showToast('Vui lòng nhập Thiết kế tính cách ở Tab 2!', 'warning');
                return;
            }
            const roleplayLevel = document.getElementById('new-char-roleplay-level')?.value || 'romantic';
            const actionPatterns = document.getElementById('new-char-actions')?.value.trim() || '';
            if (roleplayLevel === 'mature18' && age < 18) {
                showToast('⚠️ Chế độ Trưởng thành / Táo bạo 18+ yêu cầu độ tuổi nhân vật từ 18 trở lên.', 'warning');
                return;
            }
            const safetyError = checkSafetyViolation([name, tagline, tagsRaw, personality, actionPatterns, relationship, setting].join(' '));
            if (safetyError) {
                showToast('⛔ ' + safetyError, 'warning');
                return;
            }
            const pronouns = inferDefaultPronouns([relationship, personality, tagline, setting].join(' '));
            let greeting = document.getElementById('new-char-greeting').value.trim();
            if (!greeting) {
                const firstAct = actionPatterns
                    ? actionPatterns.split(',')[0].trim()
                    : '<ngước mắt nhìn sang, giữ nét điềm tĩnh>';
                const actFmt = firstAct.startsWith('<') ? firstAct : `<${firstAct}>`;
                const locSnippet = setting ? ` (${setting.split(/[.,;\n]/)[0].trim()})` : '';
                const baseGreeting = affection >= 40
                    ? `${actFmt}${locSnippet} Tới rồi à? Ngồi xuống đây đi, tớ đợi cậu nãy giờ đấy.`
                    : `${actFmt}${locSnippet} Ừ chào cậu, có chuyện gì không?`;
                greeting = applyPronounsToReply(baseGreeting, pronouns);
            }
            const greetingSafety = checkSafetyViolation(greeting);
            if (greetingSafety) {
                showToast('⛔ ' + greetingSafety, 'warning');
                return;
            }
            const avatar = document.getElementById('new-char-avatar').value.trim() || 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=85';
            const cover = document.getElementById('new-char-cover').value.trim() || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80';

            const vibeMap = {
                boygirl_sweet: { isBL: false, isBG: true, isGL: false, category: 'boygirl', vibe: 'sweet', label: 'Boygirl • Dịu dàng' },
                boygirl_cool: { isBL: false, isBG: true, isGL: false, category: 'boygirl', vibe: 'sweet', label: 'Boygirl • Cá tính' },
                jealous: { isBL: true, isBG: false, isGL: false, category: 'boylove', vibe: 'jealous', label: 'BL • Chiếm hữu & Ghen' },
                twisted: { isBL: true, isBG: false, isGL: false, category: 'boylove', vibe: 'twisted', label: 'BL • Tâm lý vặn vẹo' },
                goofy: { isBL: true, isBG: false, isGL: false, category: 'boylove', vibe: 'goofy', label: 'BL • Ngốc nghếch' },
                girllove: { isBL: false, isBG: false, isGL: true, category: 'girllove', vibe: 'sweet', label: 'GL • Ngọt ngào' },
                sweet: { isBL: false, isBG: true, isGL: false, category: 'boygirl', vibe: 'sweet', label: 'Boygirl • Lãng mạn' }
            };
            const combinedProfileText = [relationship, personality, tagline, tagsRaw].join(' ').toLowerCase();
            let autoVibeKey = vibe;
            let customAutoVibe = null;
            if (!vibe || vibe === 'auto') {
                if (/\b(boylove|boy love|đam mỹ|\bbl\b|nam\s*[-–]\s*nam)\b/.test(combinedProfileText)) {
                    autoVibeKey = /ghen|chiếm hữu/.test(combinedProfileText) ? 'jealous' : (/vặn vẹo|tâm lý|lạnh/.test(combinedProfileText) ? 'twisted' : 'goofy');
                } else if (/\b(girllove|girl love|bách hợp|\bgl\b|nữ\s*[-–]\s*nữ)\b/.test(combinedProfileText)) {
                    autoVibeKey = 'girllove';
                } else if (/\b(anh em|chị em|em gái|em trai|gia đình|bạn thân|bạn bè|đồng nghiệp|học sinh|bình thường)\b/.test(combinedProfileText)) {
                    const relLabel = relationship ? relationship.split(/[.,;]/)[0].trim() : 'Đời thường';
                    customAutoVibe = {
                        isBL: false,
                        isBG: false,
                        isGL: false,
                        category: 'normal',
                        vibe: 'normal',
                        label: relLabel.length <= 24 ? relLabel : 'Đời thường • Tự nhiên'
                    };
                } else {
                    autoVibeKey = 'boygirl_sweet';
                }
            }
            const mappedVibe = customAutoVibe || vibeMap[autoVibeKey] || vibeMap.boygirl_sweet;

            const nowIso = new Date().toISOString();
            const newChar = {
                id: 'char_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                isPublic: selectedVisibility === 'public',
                gender: selectedGender,
                isCustom: true,
                publishedAt: nowIso,
                creatorName: appState.user?.name || 'Bạn',
                creatorId: currentUser?.uid || appState.user?.uid || appState.userId || '',
                chatCount: 0,
                followersCount: 0,
                isFollowed: false,
                name,
                age,
                category: mappedVibe.category,
                isBG: mappedVibe.isBG,
                isGL: mappedVibe.isGL,
                tags,
                shortBio: tagline,
                tagline,
                isBL: mappedVibe.isBL,
                vibe: mappedVibe.vibe,
                vibeLabel: mappedVibe.label,
                imageUpdatedAt: new Date().toISOString(),
                personality,
                relationship,
                setting,
                greeting,
                avatar,
                cover,
                wallpaper: cover,
                wallpaperDim: 78,
                affection,
                lastDelta: null,
                memoryBrain: {
                    pronouns,
                    tone: tagline,
                    personality,
                    relationship,
                    setting,
                    roleplayLevel,
                    actionPatterns,
                    memories: []
                },
                memories: [],
                messages: [{
                    id: 'msg_init_' + Date.now(),
                    sender: 'ai',
                    text: greeting,
                    timestamp: getCurrentTime()
                }]
            };

            appState.characters.unshift(newChar);
            appState.deckIndex = 0;
            saveAppState();

            const synced = await syncCharacterBrainToFirestore(newChar, true);
            await syncCharacterKeywordsToFirestore(newChar);

            e.target.reset();
            const previewEl = document.getElementById('new-char-avatar-preview');
            if (previewEl) {
                previewEl.src = 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80';
            }
            selectCreateCharGender('Nữ');
            selectCreateCharVisibility('public');
            switchCreateCharTab(1);
            closeModal('create-char-modal');
            renderHomeCharacters();
            renderSearchTab();
            renderSidebarCharacters();
            renderProfileTab();
            openChatWithCharacter(newChar.id);
            if (synced) {
                showToast(`💖 Đã đăng nhân vật ${name} lên danh sách chung!`);
            } else {
                showToast(`⚠️ Đã tạo ${name} trên máy nhưng chưa đồng bộ được Firestore (kiểm tra mạng/Rules).`, 'warning');
            }
        }

        function clearCurrentChatHistory() {
            const char = getActiveChar();
            const activeUid = currentUser?.uid || appState.user?.uid || '';
            if (!isUserAuthenticated() || !activeUid || (char.chatUserId && char.chatUserId !== activeUid)) {
                showToast('Bạn không có quyền xóa cuộc trò chuyện này.', 'warning');
                return;
            }
            char.messages = [{
                id: 'msg_reset_' + Date.now(),
                sender: 'ai',
                text: char.greeting,
                timestamp: getCurrentTime()
            }];
            char.lastDelta = null;
            saveAppState();
            syncChatToFirestore(char);
            updateChatsNavBadge();
            renderMessages();
            renderSidebarCharacters();
            updateHeaderUI();
            closeModal('profile-modal');
            showToast('Đã làm mới cuộc trò chuyện (Bộ não & Từ khóa vẫn được giữ nguyên).');
        }

        function deleteCurrentCharacter() {
            if (appState.characters.length <= 1) return;
            const char = getActiveChar();
            const activeUid = currentUser?.uid || appState.user?.uid || '';
            if (!isUserAuthenticated() || !activeUid || char.creatorId !== activeUid) {
                showToast('Chỉ người tạo nhân vật mới có quyền xóa.', 'warning');
                return;
            }
            appState.characters = appState.characters.filter(c => c.id !== char.id);
            appState.activeCharId = appState.characters[0].id;
            appState.deckIndex = 0;
            saveAppState();
            if (window.NomonchiFirestore) {
                window.NomonchiFirestore.deleteCharacterDocs(char.id, activeUid).catch(() => {});
            }
            closeModal('profile-modal');
            switchToHomeView();
            showToast(`Đã xóa nhân vật ${char.name}.`);
        }

        // =========================================================================
        // 8B. CÀI ĐẶT: HỒ SƠ CỦA BẠN & TAB QUẢN LÝ BỘ NÃO GHI NHỚ (ai_memory)
        // =========================================================================
        function openUserSettingsModal(defaultTab = 'profile') {
            document.getElementById('user-modal-preview').src = appState.user.avatar || 'https://placehold.co/150x150/1f2937/f472b6?text=U';
            document.getElementById('input-user-name').value = appState.user.name || '';
            document.getElementById('input-user-bio').value = appState.user.bio || '';
            const ageEl = document.getElementById('input-user-age');
            if (ageEl) ageEl.value = appState.user.age || '';
            const prefEl = document.getElementById('input-user-pref-gender');
            if (prefEl) prefEl.value = appState.user.preferredCharGender || 'Tất cả';

            brainSelectedCharId = appState.activeCharId || appState.characters[0]?.id;
            editingBrainItemId = null;
            populateBrainCharSelect();
            renderBrainEditor();

            switchSettingsTab(defaultTab);
            openModal('user-modal');
        }

        function switchSettingsTab(tabName, showTabs = false) {
            const tabProfile = document.getElementById('settings-tab-profile');
            const tabBrain = document.getElementById('settings-tab-brain');
            const tabsBar = document.getElementById('user-modal-tabs-bar');
            const titleEl = document.getElementById('user-modal-title');
            if (tabsBar) tabsBar.classList.toggle('hidden', !showTabs);

            if (tabName === 'brain') {
                tabProfile.classList.add('hidden');
                tabBrain.classList.remove('hidden');
                if (titleEl) titleEl.textContent = 'Cách Xưng Hô & Sở Thích Của Bạn';
                renderBrainEditor();
            } else {
                tabBrain.classList.add('hidden');
                tabProfile.classList.remove('hidden');
                if (titleEl) titleEl.textContent = 'Chỉnh Sửa Hồ Sơ';
            }
        }

        function populateBrainCharSelect() {
            const select = document.getElementById('brain-char-select');
            if (!select) return;
            select.innerHTML = appState.characters.map(c =>
                `<option value="${escapeHtmlSafe(c.id)}" ${c.id === brainSelectedCharId ? 'selected' : ''}>${escapeHtml(c.name)} (${escapeHtml(c.tagline)})</option>`
            ).join('');
        }

        function onBrainCharChange() {
            const select = document.getElementById('brain-char-select');
            brainSelectedCharId = select.value;
            editingBrainItemId = null;
            renderBrainEditor();
        }

        function getBrainSelectedChar() {
            return appState.characters.find(c => c.id === brainSelectedCharId) || getActiveChar();
        }

        function renderBrainEditor() {
            const char = getBrainSelectedChar();
            if (!char) return;
            ensureCharacterBrainDefaults(char);

            const canEditCore = isCharacterOwner(char);
            ['brain-char-name', 'brain-char-age', 'brain-char-relationship', 'brain-char-tags', 'brain-char-roleplay-level', 'brain-char-actions', 'brain-char-tone', 'brain-char-personality'].forEach(fid => {
                const el = document.getElementById(fid);
                if (el) {
                    el.disabled = !canEditCore;
                    el.classList.toggle('opacity-60', !canEditCore);
                    el.classList.toggle('cursor-not-allowed', !canEditCore);
                }
            });
            const saveBrainBtn = document.querySelector('button[onclick="saveBrainProfileConfig()"]');
            if (saveBrainBtn) {
                saveBrainBtn.disabled = !canEditCore;
                saveBrainBtn.classList.toggle('opacity-50', !canEditCore);
                saveBrainBtn.classList.toggle('cursor-not-allowed', !canEditCore);
                saveBrainBtn.innerHTML = canEditCore
                    ? '<i class="fa-solid fa-floppy-disk mr-1.5"></i> Lưu cấu hình vai trò &amp; tính cách'
                    : '<i class="fa-solid fa-lock mr-1.5"></i> Chỉ người tạo mới sửa được thông tin gốc nhân vật';
            }

            document.getElementById('brain-char-name').value = char.name || '';
            document.getElementById('brain-char-age').value = char.age || 23;
            document.getElementById('brain-char-relationship').value = char.relationship || char.memoryBrain.relationship || '';
            document.getElementById('brain-char-tags').value = (char.tags || []).join(', ');
            const rpSelect = document.getElementById('brain-char-roleplay-level');
            if (rpSelect) rpSelect.value = char.memoryBrain.roleplayLevel || 'romantic';
            const actInput = document.getElementById('brain-char-actions');
            if (actInput) actInput.value = char.memoryBrain.actionPatterns || '';
            document.getElementById('brain-char-tone').value = char.memoryBrain.tone || '';
            document.getElementById('brain-char-personality').value = char.memoryBrain.personality || '';

            const items = char.memoryBrain.memories || [];
            document.getElementById('brain-items-count').textContent = items.length;

            const listEl = document.getElementById('brain-items-list');
            listEl.innerHTML = '';

            if (items.length === 0) {
                listEl.innerHTML = `<p class="text-xs text-gray-400 text-center py-4 bg-white/[0.02] rounded-xl border border-white/5">Chưa có mục ghi nhớ nào cho ${escapeHtmlSafe(char.name)}.</p>`;
                return;
            }

            items.forEach(item => {
                const row = document.createElement('div');
                row.className = 'p-3 rounded-xl bg-black/35 border border-white/10 flex items-start justify-between gap-2.5';

                if (editingBrainItemId === item.id) {
                    const safeItemId = escapeHtmlSafe(item.id);
                    row.innerHTML = `
                        <div class="min-w-0 flex-1 space-y-2">
                            <span class="px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 text-[10px] font-semibold border border-cyan-500/30">${escapeHtmlSafe(item.type)}</span>
                            <input type="text" id="brain-edit-input-${safeItemId}" value="${escapeHtmlSafe(item.content || '')}" class="w-full bg-black/60 border border-cyan-400/50 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none">
                        </div>
                        <div class="flex items-center gap-1 shrink-0 pt-5">
                            <button type="button" data-action="save" class="px-2.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-semibold">Lưu</button>
                            <button type="button" data-action="cancel" class="px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300 text-[11px]">Hủy</button>
                        </div>
                    `;
                    row.querySelector('[data-action="save"]')?.addEventListener('click', () => saveBrainItemEdit(item.id));
                    row.querySelector('[data-action="cancel"]')?.addEventListener('click', () => cancelBrainItemEdit());
                } else {
                    row.innerHTML = `
                        <div class="min-w-0 flex-1">
                            <div class="flex items-center gap-1.5 mb-1">
                                <span class="px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 text-[10px] font-semibold border border-cyan-500/30">${escapeHtmlSafe(item.type)}</span>
                                <span class="text-[10px] text-gray-500">${escapeHtmlSafe(item.date || '')}</span>
                            </div>
                            <p class="text-xs text-gray-200 leading-relaxed break-words">${escapeHtmlSafe(item.content)}</p>
                        </div>
                        <div class="flex items-center gap-1 shrink-0">
                            <button type="button" data-action="edit" class="p-1.5 rounded-lg text-gray-400 hover:text-cyan-300 hover:bg-cyan-500/10 transition" title="Sửa mục này">
                                <i class="fa-solid fa-pen text-[11px]"></i>
                            </button>
                            <button type="button" data-action="delete" class="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition" title="Xóa mục này">
                                <i class="fa-solid fa-trash-can text-[11px]"></i>
                            </button>
                        </div>
                    `;
                    row.querySelector('[data-action="edit"]')?.addEventListener('click', () => editBrainMemoryItem(item.id));
                    row.querySelector('[data-action="delete"]')?.addEventListener('click', () => deleteBrainMemoryItem(item.id));
                }
                listEl.appendChild(row);
            });
        }

        function saveBrainProfileConfig() {
            const char = getBrainSelectedChar();
            if (!isCharacterOwner(char)) {
                showToast('🔒 Bạn không thể sửa thông tin gốc của nhân vật do người khác tạo.', 'warning');
                return;
            }
            ensureCharacterBrainDefaults(char);

            const newName = document.getElementById('brain-char-name').value.trim();
            const newAge = parseInt(document.getElementById('brain-char-age').value || char.age, 10);
            const newRelationship = document.getElementById('brain-char-relationship')?.value.trim() || '';
            const newTagsRaw = document.getElementById('brain-char-tags').value.trim();
            const newRoleplayLevel = document.getElementById('brain-char-roleplay-level')?.value || 'romantic';
            const newActionPatterns = document.getElementById('brain-char-actions')?.value.trim() || '';
            const newTone = document.getElementById('brain-char-tone').value.trim();
            const newPersonality = document.getElementById('brain-char-personality').value.trim();

            const safetyError = checkSafetyViolation([newName, newRelationship, newTagsRaw, newTone, newPersonality, newActionPatterns].join(' '));
            if (safetyError) {
                showToast('⛔ ' + safetyError, 'warning');
                return;
            }

            const effectiveAge = (!isNaN(newAge) && newAge >= 1) ? newAge : char.age;
            if (newRoleplayLevel === 'mature18' && effectiveAge < 18) {
                showToast('⚠️ Chế độ Trưởng thành 18+ yêu cầu độ tuổi từ 18 trở lên.', 'warning');
                return;
            }

            if (newName) char.name = newName;
            if (!isNaN(newAge) && newAge >= 1) char.age = newAge;
            char.memoryBrain.roleplayLevel = newRoleplayLevel;
            char.memoryBrain.actionPatterns = newActionPatterns;
            if (newTagsRaw) {
                char.tags = newTagsRaw.split(',').map(t => t.trim()).filter(Boolean).slice(0, 6);
            }
            char.relationship = newRelationship;
            char.memoryBrain.relationship = newRelationship;
            char.memoryBrain.pronouns = inferDefaultPronouns([newRelationship, newPersonality, newTone, char.setting].filter(Boolean).join(' '));
            char.memoryBrain.tone = newTone;
            char.memoryBrain.personality = newPersonality;
            if (newPersonality) char.personality = newPersonality;

            saveAppState();
            syncCharacterBrainToFirestore(char);
            populateBrainCharSelect();
            renderHomeCharacters();
            renderSidebarCharacters();
            if (appState.currentView === 'chat') updateHeaderUI();

            showToast(`✅ Đã lưu cấu hình Bộ não cho ${char.name}!`, 'memory');
        }

        function addBrainMemoryItem() {
            const char = getBrainSelectedChar();
            ensureCharacterBrainDefaults(char);

            const type = document.getElementById('brain-new-type').value;
            const contentInput = document.getElementById('brain-new-content');
            const content = contentInput.value.trim();
            if (!content) {
                showToast('Vui lòng nhập nội dung cần ghi nhớ!', 'warning');
                return;
            }
            const safetyError = checkSafetyViolation(content);
            if (safetyError) {
                showToast('⛔ ' + safetyError, 'warning');
                return;
            }

            char.memoryBrain.memories.unshift({
                id: 'brain_' + Date.now(),
                type,
                content,
                date: new Date().toLocaleDateString('vi-VN')
            });

            contentInput.value = '';
            saveAppState();
            syncCharacterBrainToFirestore(char);
            renderBrainEditor();
            renderHomeCharacters();
            showToast(`🧠 Đã thêm vào Bộ não của ${char.name}!`, 'memory');
        }

        function editBrainMemoryItem(itemId) {
            editingBrainItemId = itemId;
            renderBrainEditor();
            const inputEl = document.getElementById(`brain-edit-input-${itemId}`);
            if (inputEl) inputEl.focus();
        }

        function saveBrainItemEdit(itemId) {
            const char = getBrainSelectedChar();
            ensureCharacterBrainDefaults(char);
            const item = char.memoryBrain.memories.find(m => m.id === itemId);
            const inputEl = document.getElementById(`brain-edit-input-${itemId}`);
            if (item && inputEl && inputEl.value.trim()) {
                const safetyError = checkSafetyViolation(inputEl.value.trim());
                if (safetyError) {
                    showToast('⛔ ' + safetyError, 'warning');
                    return;
                }
                item.content = inputEl.value.trim();
                item.date = new Date().toLocaleDateString('vi-VN');
                saveAppState();
                syncCharacterBrainToFirestore(char);
                showToast('✏️ Đã cập nhật mục ghi nhớ!', 'memory');
            }
            editingBrainItemId = null;
            renderBrainEditor();
        }

        function cancelBrainItemEdit() {
            editingBrainItemId = null;
            renderBrainEditor();
        }

        function deleteBrainMemoryItem(itemId) {
            const char = getBrainSelectedChar();
            ensureCharacterBrainDefaults(char);
            char.memoryBrain.memories = char.memoryBrain.memories.filter(m => m.id !== itemId);
            saveAppState();
            syncCharacterBrainToFirestore(char);
            renderBrainEditor();
            renderHomeCharacters();
            showToast('Đã xóa mục khỏi Bộ não.');
        }

        function handleUserAvatarUpload(event) {
            const file = event.target.files[0];
            if (!file) return;
            compressImageToDataURL(file, 400, 0.85, (dataUrl) => {
                appState.user.avatar = dataUrl;
                document.getElementById('user-modal-preview').src = dataUrl;
            });
        }

        function saveUserSettings() {
            const name = document.getElementById('input-user-name').value.trim();
            const bio = document.getElementById('input-user-bio').value.trim();
            const ageVal = parseInt(document.getElementById('input-user-age')?.value || '', 10);
            const prefGender = document.getElementById('input-user-pref-gender')?.value || 'Tất cả';
            if (name) appState.user.name = name;
            if (!isNaN(ageVal) && ageVal >= 1) appState.user.age = ageVal;
            appState.user.bio = bio;
            appState.user.profileCompleted = true;
            applyPreferredGenderFilter(prefGender, false);
            saveAppState();

            closeModal('user-modal');
            updateUserAvatarsUI();
            renderProfileTab();
            renderSidebarCharacters();
            renderHomeCharacters();
            renderSearchTab();
            if (appState.currentView === 'chat') renderMessages();
            showToast('Đã lưu hồ sơ thành công!');

            syncUserProfileToFirestore();
        }

        // =========================================================================
        // 9. TIỆN ÍCH (UTILITIES: MODAL, SIDEBAR, NÉN ẢNH, TOAST)
        // =========================================================================
        function openModal(id) {
            const el = document.getElementById(id);
            if (!el) return;
            el.classList.remove('hidden');
            el.classList.add('flex');
        }

        function closeModal(id) {
            const el = document.getElementById(id);
            if (!el) return;
            el.classList.add('hidden');
            el.classList.remove('flex');
        }

        function toggleSidebar() {
            const sidebar = document.getElementById('sidebar');
            const overlay = document.getElementById('sidebar-overlay');
            const isClosed = sidebar.classList.contains('-translate-x-full');
            if (isClosed) {
                sidebar.classList.remove('-translate-x-full');
                overlay.classList.remove('hidden');
            } else {
                sidebar.classList.add('-translate-x-full');
                overlay.classList.add('hidden');
            }
        }

        function getCurrentTime() {
            return new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        }

        function compressImageToDataURL(file, maxWidth, quality, callback) {
            const reader = new FileReader();
            reader.onload = function(event) {
                const img = new Image();
                img.onload = function() {
                    const canvas = document.createElement('canvas');
                    let width = img.width;
                    let height = img.height;
                    if (width > maxWidth) {
                        height = Math.round((height * maxWidth) / width);
                        width = maxWidth;
                    }
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);
                    let dataUrl = canvas.toDataURL('image/jpeg', quality);
                    if (dataUrl.length > 260000) {
                        dataUrl = canvas.toDataURL('image/jpeg', 0.52);
                    }
                    callback(dataUrl);
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(file);
        }

        function showToast(message, type = 'info') {
            const container = document.getElementById('toast-container');
            const toast = document.createElement('div');
            const borderClass = type === 'memory'
                ? 'border-purple-400/50 bg-purple-950/90 text-purple-100'
                : type === 'affection'
                    ? 'border-pink-400/50 bg-pink-950/90 text-pink-100'
                    : type === 'warning'
                        ? 'border-amber-400/50 bg-amber-950/90 text-amber-100'
                        : 'border-pink-400/40 bg-[#181a24]/95 text-white';

            toast.className = `px-4 py-3 rounded-2xl border backdrop-blur-md shadow-xl text-xs font-medium flex items-center gap-2 transition-all duration-300 transform translate-y-0 opacity-100 ${borderClass}`;
            const msgSpan = document.createElement('span');
            msgSpan.textContent = String(message == null ? '' : message);
            toast.appendChild(msgSpan);

            container.appendChild(toast);
            setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transform = 'translateY(-8px)';
                setTimeout(() => toast.remove(), 300);
            }, 3400);
        }

        function detectAndApplyDeviceProfile() {
            const vw = window.innerWidth || document.documentElement.clientWidth || 375;
            const dpr = window.devicePixelRatio || 1;
            const cores = navigator.hardwareConcurrency || 4;
            const mem = navigator.deviceMemory || 4;

            let screenTier = 'standard';
            if (vw <= 335) screenTier = 'narrow';
            else if (vw >= 600) screenTier = 'wide';

            const isLowPerf = (cores <= 4 && mem <= 4) || (dpr >= 3 && cores <= 4);
            const perfTier = isLowPerf ? 'low' : 'normal';

            const root = document.documentElement;
            root.setAttribute('data-screen-tier', screenTier);
            root.setAttribute('data-perf-tier', perfTier);
            root.style.setProperty('--vw', vw + 'px');
            root.style.setProperty('--dpr', String(dpr));
        }

        window.addEventListener('resize', detectAndApplyDeviceProfile);
        window.addEventListener('orientationchange', () => setTimeout(detectAndApplyDeviceProfile, 120));

        function hideSplashScreen() {
            const splash = document.getElementById('splash-screen');
            if (!splash || splash.dataset.hidden === '1') return;
            splash.dataset.hidden = '1';
            splash.style.opacity = '0';
            setTimeout(() => { splash.style.display = 'none'; }, 480);
        }

        window.onload = function() {
            setTimeout(hideSplashScreen, 1600);
            detectAndApplyDeviceProfile();
            loadAppState();
            applyAppSettings();
            updateDorayakiBadges();
            switchHomeTab(appState.activeHomeTab || 'home');
            updateChatsNavBadge();
            if (window.NomonchiAuth) {
                window.NomonchiAuth.checkRedirectResult().then((res) => {
                    if (res && res.user) {
                        onAuthenticatedUser(res.user, { isNewRegistration: Boolean(res.isNewUser) });
                    }
                }).catch(() => {});
                let initialAuthSynced = false;
                window.NomonchiAuth.onChange((user) => {
                    currentUser = user || null;
                    if (user) {
                        appState.user.isLoggedIn = true;
                        appState.user.uid = user.uid;
                        appState.userId = user.uid;
                    } else {
                        appState.user.isLoggedIn = false;
                        sessionAdminUnlockedUid = '';
                    }
                    updateDorayakiBadges();
                    renderProfileTab();
                    if (!initialAuthSynced && window.NomonchiFirestore && window.NomonchiFirestore.ready) {
                        initialAuthSynced = true;
                        syncAllWithFirestore(false);
                    } else if (user && window.NomonchiFirestore && !isSyncingFirestore) {
                        syncAllWithFirestore(false);
                    }
                });
            } else if (window.NomonchiFirestore && window.NomonchiFirestore.ready) {
                syncAllWithFirestore(false);
            }
        };
