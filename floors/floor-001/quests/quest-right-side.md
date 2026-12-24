---
quest_id: "quest-f001-right-side"
floor: 1
strata_act: 1
title_zh: "站在右邊"
title_en: "On the Right Side"
quest_type: "支線任務"
estimated_duration_min: 20
cross_floor_thread: ""
prerequisites: []
world_flags_set:
  - "flag_f001_flock_right_side"
  - "flag_f001_ditch_plank_felt"
  - "flag_f001_flock_crossed"
  - "flag_f001_flock_sheltered"
flag_rules:
  flag_f001_flock_right_side:
    npc_present: ["char-f001-renate"]
    trigger: "玩家這回合自己寫出走到羊群右邊，並慢慢走或站住不動。用跑的、用喊的、只答應幫忙，都不算"
  flag_f001_ditch_plank_felt:
    requires_flags: ["flag_f001_flock_right_side"]
    trigger: "玩家這回合自己寫出用手按或用腳踩溝上的木板，或蹲下去摸木板底下。只看著羊不算"
  flag_f001_flock_crossed:
    requires_flags: ["flag_f001_ditch_plank_felt"]
    excludes_flags: ["flag_f001_flock_sheltered"]
    npc_present: ["char-f001-renate"]
    trigger: "玩家這回合自己寫出下到溝裡用手或肩膀頂住木板，讓羊過去。只說要過溝不算"
  flag_f001_flock_sheltered:
    requires_flags: ["flag_f001_ditch_plank_felt"]
    excludes_flags: ["flag_f001_flock_crossed"]
    npc_present: ["char-f001-renate"]
    trigger: "玩家這回合自己寫出坐或站在石棚的開口當門，擋住羊。只把羊帶到石棚不算"
ai_assisted: true
ai_role: "AI 依本層既有設定與公開討論起草；尚未經真人審閱"
ai_workflow: "讀本層設定、PR #777 草稿、issue #718 與 #796 的公開內容和試走版原始碼，避開重複後起草，再自行重讀刪修；未試玩"
human_curator: "community-starter"
human_reviewed: false
design_notes:
  - "本計畫原創任務。"
  - "東牧場在城牆內、河的東岸，對面是河港。可以坐船過來，也可以從市集那座橋的東頭沿河往南走。位置依 issue #718 的說明和試走版地圖；原作有沒有這座牧場待考據。"
  - "任務只寫雲壓下來，不寫一定會下雨，天氣照引擎決定。沒下雨，兩個選擇的麻煩也還在。"
  - "牧場裡的水溝、木板和石棚都是原創，試走版目前沒有做河的東岸。"
  - "試走版往美黛的路上已有牧羊人，用火讓羊認路；谷口村有靠鈴聲找牛的人。這裡用的是人站的位置，不用火也不用鈴。"
---

# 站在右邊

**在哪裡開始**：東牧場的草坡。雲壓得很低，風停了，羊全部轉成同一個方向。蕾娜特對著坡下喊：「你，站右邊。——不是你，你吃你的。」

**做什麼**：

1. 老狗阿左右眼看不見，只會往左邊繞，右邊要有人。走到羊群右邊，手張開，慢慢走。走快了羊就散；停下來，羊也停，三十顆頭一起看過來。
2. 羊擠在一起往坡下移，聞得到溼草和羊油。最前面那隻走到水溝邊，看著木板，不走了。後面的頂上來，牠還是不走。
3. 羊不笨，是有什麼不對。伸手按木板，它往下沉，又彈回來。底下墊的石頭被水帶走了一顆。
4. 過了溝就是羊圈。溝這一邊只有一間沒有門的舊石棚，擠得下全部的羊。

**怎麼選**：

- **過溝**：玩家下到溝裡，用肩膀頂住木板，水冷到膝蓋。羊一隻一隻從頭上走過去，蕾娜特在對面數。全部回到圈裡，可是肚子的毛都是泥水，要等好幾天才能剪，提奧的籃子空著。
- **留在石棚**：毛是乾的，但石棚沒有門，要有人坐在開口擋著。羊的呼吸熱熱地噴在背上，有一隻把下巴放到玩家肩膀上。蕾娜特入夜才來換手，那個晚上她在石頭上坐到天亮。

**還沒決定**：羊在溝邊低頭吃草，阿左趴著看，可以慢慢想。

**不會發生**：不會有羊淹死或走失。

**結尾**：蕾娜特數完，三十隻，加上隔壁。她拍拍阿左，跟牠說右邊今天有人。
