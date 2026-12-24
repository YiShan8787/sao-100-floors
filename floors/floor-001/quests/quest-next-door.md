---
quest_id: "quest-f001-next-door"
floor: 1
strata_act: 1
title_zh: "隔壁的毛"
title_en: "Next Door’s Wool"
quest_type: "支線任務"
estimated_duration_min: 15
cross_floor_thread: ""
prerequisites: []
world_flags_set:
  - "flag_f001_fleece_sorted"
  - "flag_f001_goat_down_felt"
  - "flag_f001_down_spun"
  - "flag_f001_down_hung"
flag_rules:
  flag_f001_fleece_sorted:
    npc_present: ["char-f001-theo"]
    trigger: "玩家這回合自己寫出把手伸進籃子摸羊毛，並說出摸起來有什麼不同。只看或只問不算"
  flag_f001_goat_down_felt:
    requires_flags: ["flag_f001_fleece_sorted"]
    trigger: "玩家這回合自己寫出把手指伸進山羊隔壁的毛裡，摸到底下那一層。只靠近或只看到牠不算"
  flag_f001_down_spun:
    requires_flags: ["flag_f001_goat_down_felt"]
    excludes_flags: ["flag_f001_down_hung"]
    npc_present: ["char-f001-theo"]
    trigger: "玩家這回合自己寫出把軟毛交給提奧紡成線。只問能做什麼不算"
  flag_f001_down_hung:
    requires_flags: ["flag_f001_goat_down_felt"]
    excludes_flags: ["flag_f001_down_spun"]
    trigger: "玩家這回合自己寫出把軟毛掛回荊棘籬上。只說不要紡不算"
ai_assisted: true
ai_role: "AI 依本層既有設定與公開討論起草；尚未經真人審閱"
ai_workflow: "讀本層設定、PR #777 草稿、issue #718 與 #796 的公開內容和試走版原始碼，避開重複後起草，再自行重讀刪修；未試玩"
human_curator: "community-starter"
human_reviewed: false
design_notes:
  - "本計畫原創任務。山羊粗毛底下有一層很細的絨毛，換毛時會自己掉、可以用手梳下來，這是現實裡的事。"
  - "東牧場在城牆內、河的東岸，對面是河港。可以坐船過來，也可以從市集那座橋的東頭沿河往南走。位置依 issue #718 的說明和試走版地圖；原作有沒有這座牧場待考據。"
  - "issue #718 提到另一個任務會撿到一把軟毛，還沒有用處。這個任務可以接上，但不是必要：玩家沒有那把毛，就用荊棘籬上的。那個任務的旗標還沒公開，所以這裡沒有寫成前置。"
  - "那把毛怎麼到對岸，敘事不說破。玩家看到鳥來叼毛，可以自己猜。如果原任務已經定了來源，以原任務為準。"
  - "兩個結局用 excludes_flags 互斥。線沒有數值，也不是裝備。"
---

# 隔壁的毛

**在哪裡開始**：東牧場剪毛的棚子前。蕾娜特在剪羊，提奧蹲在三個籃子中間說個不停：「你的手借我一下，然後眼睛閉起來。」

**做什麼**：

1. 閉著眼睛摸。第一籃又油又粗，第二籃短而捲，第三籃軟一點，還是會刺。摸完手是滑的，有羊的味道。
2. 玩家身上有在別處撿到的軟毛，就拿出來比；沒有，提奧會指牧場角落的荊棘籬，上面掛著幾團。握住它，手裡像什麼都沒有，只是慢慢變熱。提奧忽然不說話了。這不是羊的毛。
3. 沿著荊棘籬找。掛毛的高度比羊背高一點，地上有腳印，還有被啃過的樹皮。盡頭站著一隻山羊，混在羊群裡，名字叫隔壁。
4. 牠不讓人碰背。蹲低，手放著不動，等牠自己靠過來。外面的毛像掃把，手指再往裡面，就是那一層軟的。牠正在換毛，輕輕一帶就下來一把。

**怎麼選**（全部加起來只夠做一件小東西）：

- **交給提奧紡**：他站著紡，一步也沒有走，線細到看不太清楚。做成一圈，剛好套住一隻手腕，給玩家，要送誰都可以。荊棘籬那一季是空的。
- **掛回荊棘籬**：退開幾步等著。一隻小鳥飛來，叼走一撮，往河那邊去了。提奧看了很久，說沒關係，然後低頭繼續紡他的粗線。

**還沒決定**：毛先放在提奧的窗台上，用一顆石頭壓著。

**不會發生**：不剪隔壁的毛，也不用替牠找主人。
