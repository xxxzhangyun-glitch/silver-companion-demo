import { useEffect, useMemo, useState } from "react";
import {
  FaCameraRotate,
  FaCalendarDays,
  FaChevronLeft,
  FaCommentDots,
  FaHouse,
  FaHeartPulse,
  FaImage,
  FaLocationDot,
  FaBatteryFull,
  FaSignal,
  FaWifi,
  FaMicrophoneSlash,
  FaPhone,
  FaPhoneSlash,
  FaUserGroup,
  FaVideo,
  FaVideoSlash,
  FaVolumeHigh,
} from "react-icons/fa6";

const asset = (name) => `${import.meta.env.BASE_URL}assets/${name}`;

const primary = {
  home: asset("home.png"),
  health: asset("health.png"),
  family: asset("family.png"),
  companion: asset("companion-screen.png"),
};

const nav = [
  ["home", "首页", FaHouse],
  ["health", "健康", FaHeartPulse],
  ["family", "家庭", FaUserGroup],
  ["companion", "陪伴", FaCommentDots],
];

const flows = {
  health: ["health", "health-detail", "health-record"],
  family: ["family", "contact", "message", "album", "photo-detail", "memory"],
  companion: ["companion", "chat", "activity"],
};

export function App() {
  const [screen, setScreen] = useState("home");
  const [toast, setToast] = useState("");
  const [pressure, setPressure] = useState({ high: "120", low: "80" });
  const [chat, setChat] = useState([
    { from: "ai", text: "张阿姨，早上好！今天感觉怎么样？" },
  ]);
  const [draft, setDraft] = useState("");
  const [activity, setActivity] = useState(null);
  const [call, setCall] = useState(null);
  const [canvasScale, setCanvasScale] = useState(1);

  useEffect(() => {
    const fitCanvas = () => setCanvasScale(Math.min(window.innerWidth / 1194, window.innerHeight / 834));
    fitCanvas();
    window.addEventListener("resize", fitCanvas);
    return () => window.removeEventListener("resize", fitCanvas);
  }, []);

  const active = useMemo(() => {
    return Object.entries(flows).find(([, pages]) => pages.includes(screen))?.[0] || screen;
  }, [screen]);

  function notice(message) {
    setToast(message);
    window.setTimeout(() => setToast(""), 1800);
  }

  function go(next) {
    setScreen(next);
    setToast("");
  }

  function startCall(mode, returnScreen = screen) {
    setCall({ mode, phase: "confirm", returnScreen });
  }

  function closeCall() {
    if (call?.returnScreen) setScreen(call.returnScreen);
    setCall(null);
  }

  const callOverlay = call && (
    <CallFlow
      call={call}
      setCall={setCall}
      onCancel={() => setCall(null)}
      onHangup={closeCall}
    />
  );
  const immersiveAlbum = screen === "album" || screen === "photo-detail";

  if (primary[screen]) {
    return (
      <main className="stage">
        <div className="reference-screen">
          <img src={primary[screen]} alt={`${screen}一级界面`} />
          <button className="hot nav-home" aria-label="首页" onClick={() => go("home")} />
          <button className="hot nav-health" aria-label="健康" onClick={() => go("health")} />
          <button className="hot nav-family" aria-label="家庭" onClick={() => go("family")} />
          <button className="hot nav-companion" aria-label="陪伴" onClick={() => go("companion")} />
          {screen === "home" && (
            <>
              <button className="hot home-health" aria-label="查看健康情况" onClick={() => go("health-detail")} />
              <button className="hot home-reminder" aria-label="查看今日提醒" onClick={() => go("reminders")} />
              <button className="hot home-talk" aria-label="和陪伴助手说话" onClick={() => go("chat")} />
              <button className="hot home-album" aria-label="打开相册" onClick={() => go("album")} />
              <button className="hot home-call-phone" aria-label="给老伴打电话" onClick={() => startCall("phone", "home")} />
              <button className="hot home-call-video" aria-label="给老伴打视频" onClick={() => startCall("video", "home")} />
            </>
          )}
          {screen === "health" && (
            <>
              <button className="hot health-pressure" aria-label="查看血压" onClick={() => go("health-detail")} />
              <button className="hot health-report" aria-label="查看健康报告" onClick={() => go("health-record")} />
            </>
          )}
          {screen === "family" && (
            <>
              <button className="hot family-call-phone" aria-label="给老伴打电话" onClick={() => startCall("phone", "family")} />
              <button className="hot family-call-video" aria-label="给老伴打视频" onClick={() => startCall("video", "family")} />
              <button className="hot family-message" aria-label="查看留言" onClick={() => go("message")} />
              <button className="hot family-memory" aria-label="打开相册" onClick={() => go("album")} />
            </>
          )}
          {screen === "companion" && (
            <>
              <button className="hot companion-game" aria-label="继续五子棋" onClick={() => go("activity")} />
              <button className="hot companion-talk" aria-label="说说心里话" onClick={() => go("chat")} />
              <button className="hot companion-memory" aria-label="回忆往事" onClick={() => go("memory")} />
              <button className="hot companion-reminder" aria-label="今日提醒" onClick={() => go("reminders")} />
              <button className="hot companion-input" aria-label="和陪伴助手聊天" onClick={() => go("chat")} />
            </>
          )}
          {callOverlay}
        </div>
      </main>
    );
  }

  return (
    <main className="secondary-stage">
      <div className={`app-shell ${immersiveAlbum ? "immersive-shell" : ""}`} style={{ transform: `scale(${canvasScale})` }}>
      {immersiveAlbum ? (
        <header className="tablet-statusbar" aria-label="设备状态">
          <FaSignal aria-label="移动网络信号" />
          <FaWifi aria-label="无线网络" />
          <FaBatteryFull aria-label="电量充足" />
          <b>9:30</b>
        </header>
      ) : (
        <header className="topbar">
          <button className="search" onClick={() => notice("可以说出您想找的内容")}>搜索</button>
          <nav className="nav">
            {nav.map(([key, label, Icon]) => (
              <button key={key} className={active === key ? "active" : ""} onClick={() => go(key)}>
                <Icon aria-hidden="true" />{label}
              </button>
            ))}
          </nav>
          <div className="clock">9:30</div>
        </header>
      )}

      {screen === "companion" && <Companion go={go} />}
      {screen === "chat" && (
        <Chat chat={chat} draft={draft} setDraft={setDraft} setChat={setChat} go={go} notice={notice} />
      )}
      {screen === "activity" && <Activity selected={activity} setSelected={setActivity} go={go} notice={notice} />}
      {screen === "health-detail" && <HealthDetail go={go} />}
      {screen === "health-record" && (
        <HealthRecord pressure={pressure} setPressure={setPressure} go={go} notice={notice} />
      )}
      {screen === "contact" && <Contact go={go} startCall={startCall} />}
      {screen === "message" && <Messages go={go} />}
      {screen === "album" && <Album go={go} />}
      {screen === "photo-detail" && <PhotoDetail go={go} />}
      {screen === "memory" && <Memory go={go} />}
      {screen === "reminders" && <Reminders go={go} notice={notice} />}
      {toast && <div className="toast" role="status">{toast}</div>}
      {callOverlay}
      </div>
    </main>
  );
}

function PageTitle({ title, subtitle, back }) {
  return (
    <div className="page-title">
      <button className="back" onClick={back}>返回</button>
      <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
    </div>
  );
}

function Companion({ go }) {
  return (
    <section className="page companion-page">
      <div className="welcome">
        <p>早上好，张小兰</p>
        <h1>今天想一起做点什么？</h1>
        <div className="quick-actions">
          <button onClick={() => go("chat")}><b>陪我聊聊</b><span>有什么心里话，都可以告诉我</span></button>
          <button onClick={() => go("activity")}><b>一起活动</b><span>轻松锻炼、听故事、做游戏</span></button>
          <button onClick={() => go("reminders")}><b>今日关怀</b><span>提醒吃药、喝水和联系家人</span></button>
        </div>
      </div>
      <div className="companion-card">
        <img src={asset("companion.png")} alt="数字陪伴助手小暖" />
        <div className="companion-bubble">
          <b>小暖一直在</b>
          <p>今天天气不错，我们先聊聊天，还是做一组舒展操？</p>
          <button onClick={() => go("chat")}>开始陪伴</button>
        </div>
      </div>
      <div className="care-strip">
        <div><b>连续陪伴 12 天</b><span>每天一点交流，心情更舒畅</span></div>
        <div><b>今日心情：平静</b><span>家人可以看到您的关怀记录</span></div>
        <div><b>本周活动 4 次</b><span>已经完成 70% 的陪伴计划</span></div>
      </div>
    </section>
  );
}

function Chat({ chat, draft, setDraft, setChat, go, notice }) {
  const send = () => {
    if (!draft.trim()) return;
    const value = draft.trim();
    setChat((items) => [...items, { from: "me", text: value }, { from: "ai", text: "我在听。慢慢说就好，我会一直陪着您。" }]);
    setDraft("");
  };
  return (
    <section className="page">
      <PageTitle title="陪我聊聊" subtitle="小暖正在倾听" back={() => go("companion")} />
      <div className="chat-layout">
        <aside className="assistant-panel">
          <img src={asset("companion.png")} alt="陪伴助手小暖" />
          <h2>小暖</h2>
          <p>您的专属陪伴助手</p>
          <button onClick={() => notice("正在播放舒缓音乐")}>听舒缓音乐</button>
        </aside>
        <div className="conversation">
          <div className="messages">
            {chat.map((item, index) => (
              <div key={index} className={`bubble ${item.from}`}>{item.text}</div>
            ))}
          </div>
          <div className="suggestions">
            {["我今天睡得不错", "有点想孩子们", "陪我聊聊以前的事"].map((text) => (
              <button key={text} onClick={() => setDraft(text)}>{text}</button>
            ))}
          </div>
          <div className="composer">
            <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="输入想说的话，也可以直接按住说话" />
            <button onClick={send}>发送</button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Activity({ selected, setSelected, go, notice }) {
  const items = [
    ["舒展操", "10分钟", "适合晨间活动，动作轻柔"],
    ["听往事", "15分钟", "一起听一段温暖的旧时光"],
    ["记忆游戏", "8分钟", "看看老照片，唤起美好回忆"],
    ["呼吸放松", "5分钟", "跟随节奏慢慢呼吸"],
  ];
  return (
    <section className="page">
      <PageTitle title="一起活动" subtitle="选一个喜欢的，小暖陪您完成" back={() => go("companion")} />
      <div className="activity-grid">
        {items.map(([name, time, desc], i) => (
          <button className={selected === i ? "selected" : ""} key={name} onClick={() => setSelected(i)}>
            <span className="number">0{i + 1}</span><b>{name}</b><small>{time}</small><p>{desc}</p>
          </button>
        ))}
      </div>
      <div className="activity-footer">
        <div><b>{selected == null ? "请选择一个活动" : `已选择：${items[selected][0]}`}</b><span>开始后可以随时暂停，不用着急</span></div>
        <button disabled={selected == null} onClick={() => notice("活动已开始，小暖会陪着您")}>开始活动</button>
      </div>
    </section>
  );
}

function HealthDetail({ go }) {
  return (
    <section className="page">
      <PageTitle title="血压详情" subtitle="最近 7 天整体平稳" back={() => go("health")} />
      <div className="metric-hero">
        <div><span>今天 08:20</span><strong>120<small>/80</small></strong><b>正常范围</b></div>
        <button onClick={() => go("health-record")}>记录一次血压</button>
      </div>
      <div className="health-grid">
        <article className="chart-card">
          <h2>近 7 天趋势</h2>
          <div className="bars">{[68, 74, 62, 78, 70, 76, 72].map((h, i) => <i key={i} style={{ height: `${h}%` }}><span>{["一","二","三","四","五","六","日"][i]}</span></i>)}</div>
        </article>
        <article className="advice-card"><h2>健康建议</h2><p>您的血压保持稳定。今天可以继续散步 20 分钟，饮食少盐，并按时服药。</p><ul><li>早晚各测量一次</li><li>测量前安静休息 5 分钟</li><li>如有不适请及时联系家人</li></ul></article>
      </div>
    </section>
  );
}

function HealthRecord({ pressure, setPressure, go, notice }) {
  return (
    <section className="page">
      <PageTitle title="记录血压" subtitle="请填写刚刚测量的数值" back={() => go("health-detail")} />
      <div className="form-card">
        <label>高压（收缩压）<span><input value={pressure.high} onChange={(e) => setPressure({ ...pressure, high: e.target.value })} /> mmHg</span></label>
        <label>低压（舒张压）<span><input value={pressure.low} onChange={(e) => setPressure({ ...pressure, low: e.target.value })} /> mmHg</span></label>
        <label>测量时间<span><input type="time" defaultValue="08:20" /></span></label>
        <div className="form-note">当前结果位于正常范围，请继续保持规律作息。</div>
        <button className="primary" onClick={() => { notice("血压记录已保存"); window.setTimeout(() => go("health-detail"), 1000); }}>保存记录</button>
      </div>
    </section>
  );
}

function Contact({ go, startCall }) {
  const people = [["老伴", "最近联系：昨天"], ["女儿 李晓彤", "最近联系：今天 9:27"], ["儿子 李大同", "最近联系：周一"], ["孙女 李依桐", "最近联系：上周日"]];
  return (
    <section className="page">
      <PageTitle title="联系家人" subtitle="选择一位家人开始通话" back={() => go("family")} />
      <div className="contact-grid">
        {people.map(([name, recent], i) => <article key={name}><div className={`avatar avatar-${i}`}>{name.slice(0, 1)}</div><h2>{name}</h2><p>{recent}</p><div><button onClick={() => startCall("phone", "contact")}>打电话</button><button className="video" onClick={() => startCall("video", "contact")}>打视频</button></div></article>)}
      </div>
    </section>
  );
}

function CallFlow({ call, setCall, onCancel, onHangup }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (call.phase !== "waiting") return undefined;
    const connectTimer = window.setTimeout(() => {
      setCall((current) => current && { ...current, phase: "active" });
    }, 2200);
    return () => window.clearTimeout(connectTimer);
  }, [call.phase, setCall]);

  useEffect(() => {
    if (call.phase !== "active") {
      setSeconds(0);
      return undefined;
    }
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [call.phase]);

  const duration = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const typeLabel = call.mode === "video" ? "视频通话" : "电话";

  if (call.phase === "confirm") {
    return (
      <div className="call-modal-layer" role="dialog" aria-modal="true" aria-labelledby="call-confirm-title">
        <div className="call-confirm-card">
          <img src={asset("partner.png")} alt="老伴" />
          <h2 id="call-confirm-title">确认给“老伴”打{typeLabel}吗？</h2>
          <p>{call.mode === "video" ? "接通后将开启摄像头和麦克风" : "接通后将使用设备麦克风和扬声器"}</p>
          <div>
            <button className="call-cancel" onClick={onCancel}>取消</button>
            <button className="call-confirm" onClick={() => setCall((current) => ({ ...current, phase: "waiting" }))}>
              {call.mode === "video" ? <FaVideo aria-hidden="true" /> : <FaPhone aria-hidden="true" />}
              确认呼叫
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (call.phase === "waiting") {
    return (
      <div className={`call-screen waiting ${call.mode}`}>
        <div className="call-status">正在呼叫</div>
        <img className="call-partner-avatar" src={asset("partner.png")} alt="老伴" />
        <h1>老伴</h1>
        <p>{call.mode === "video" ? "正在发起视频通话…" : "正在等待对方接听…"}</p>
        <span className="calling-dots" aria-label="呼叫中"><i /><i /><i /></span>
        <button className="hangup" onClick={onHangup} aria-label="挂断并返回">
          <FaPhoneSlash aria-hidden="true" />
        </button>
        <b>挂断</b>
      </div>
    );
  }

  return (
    <div className={`call-screen active ${call.mode}`}>
      {call.mode === "video" ? (
        <>
          <img className="remote-video" src={asset("partner.png")} alt="老伴的视频画面" />
          <div className="video-shade" />
          <div className="self-video"><img src={asset("companion.png")} alt="自己的视频预览" /></div>
        </>
      ) : (
        <div className="phone-call-portrait"><img src={asset("partner.png")} alt="老伴" /></div>
      )}
      <div className="active-call-title">
        <span>{call.mode === "video" ? "视频通话中" : "正在通话"}</span>
        <h1>老伴</h1>
        <p>{duration}</p>
      </div>
      <div className="call-controls">
        <button><FaMicrophoneSlash aria-hidden="true" /><span>静音</span></button>
        <button><FaVolumeHigh aria-hidden="true" /><span>免提</span></button>
        {call.mode === "video" ? (
          <>
            <button><FaCameraRotate aria-hidden="true" /><span>翻转</span></button>
            <button><FaVideoSlash aria-hidden="true" /><span>关闭视频</span></button>
          </>
        ) : (
          <button><FaVideo aria-hidden="true" /><span>切换视频</span></button>
        )}
      </div>
      <button className="hangup active-hangup" onClick={onHangup} aria-label="挂断并返回">
        <FaPhoneSlash aria-hidden="true" />
      </button>
      <b className="hangup-label">挂断</b>
    </div>
  );
}

function Messages({ go }) {
  return (
    <section className="page">
      <PageTitle title="家庭留言" subtitle="家人的问候都在这里" back={() => go("family")} />
      <div className="message-list">
        <article><b>儿子</b><time>今天 9:02</time><p>妈，今天外面下雨，出门记得带伞，伞我放门口了！</p><button>回复留言</button></article>
        <article><b>女儿</b><time>今天 9:27</time><p>妈，这是我们周末拍的新照片。晚上我给您打电话。</p><button onClick={() => go("memory")}>查看照片</button></article>
        <article><b>孙女</b><time>昨天 19:45</time><p>奶奶，这周末回来陪您吃饭！</p><button>播放语音</button></article>
      </div>
    </section>
  );
}

function Album({ go }) {
  const photos = [
    { src: asset("lake-memory.png"), alt: "科莫湖旅行合照", featured: true },
    { src: asset("partner.png"), alt: "老伴的照片" },
    { src: asset("companion.png"), alt: "家庭健康纪念照" },
    { src: asset("lake-memory.png"), alt: "湖边小镇风景" },
    { src: asset("partner.png"), alt: "家中留影" },
  ];

  return (
    <section className="page album-page">
      <div className="album-header">
        <button className="back" onClick={() => go("home")}><FaChevronLeft aria-hidden="true" />返回</button>
        <div>
          <p>我的相册</p>
          <h1>照片</h1>
        </div>
        <button className="album-select" onClick={() => {}}>选择</button>
      </div>
      <div className="album-period">
        <div><b>珍贵回忆</b><span>2015年5月18日 · 意大利科莫湖畔</span></div>
        <button onClick={() => go("photo-detail")}>查看全部</button>
      </div>
      <div className="photo-grid">
        {photos.map((photo, index) => (
          <button
            key={`${photo.alt}-${index}`}
            className={photo.featured ? "featured" : ""}
            onClick={() => go("photo-detail")}
            aria-label={`打开照片：${photo.alt}`}
          >
            <img src={photo.src} alt={photo.alt} />
            {photo.featured && <span><FaImage aria-hidden="true" />科莫湖旅行 · 12张</span>}
          </button>
        ))}
      </div>
      <div className="album-tabs">
        <button className="active">图库</button>
        <button>为你推荐</button>
        <button>相簿</button>
        <button>搜索</button>
      </div>
    </section>
  );
}

function PhotoDetail({ go }) {
  return (
    <section className="page photo-detail-page">
      <div className="photo-detail-header">
        <button className="back" onClick={() => go("album")}><FaChevronLeft aria-hidden="true" />相册</button>
        <div><b>2015年5月18日</b><span>意大利科莫湖畔</span></div>
        <button className="album-select">更多</button>
      </div>
      <div className="photo-detail-layout">
        <figure>
          <img src={asset("lake-memory.png")} alt="老伴二人在意大利科莫湖畔的合照" />
        </figure>
        <article>
          <p className="detail-kicker">回忆</p>
          <h1>科莫湖畔的那一天</h1>
          <div className="photo-meta">
            <span><FaCalendarDays aria-hidden="true" />2015年5月18日</span>
            <span><FaLocationDot aria-hidden="true" />意大利科莫湖畔</span>
          </div>
          <p className="photo-story">在湖边小镇旅行的那天，阳光很好。我们沿着湖岸慢慢散步，也拍下了这张合照。现在再看到，还是会想起当时轻松愉快的心情。</p>
          <div className="photo-note"><b>照片里的故事</b><span>和老伴第一次去意大利旅行，一路上看了许多湖边小镇。</span></div>
        </article>
      </div>
    </section>
  );
}

function Memory({ go }) {
  return (
    <section className="page">
      <PageTitle title="家庭回忆" subtitle="珍藏在一起的好时光" back={() => go("family")} />
      <div className="memory-layout">
        <img src={asset("family.png")} alt="家庭回忆照片" />
        <article><time>2015年5月18日</time><h2>意大利科莫湖畔</h2><p>在湖边小镇旅行的那天，阳光很好。我们沿着湖岸慢慢散步，也拍下了这张合照。</p><button onClick={() => go("message")}>看看家人的留言</button></article>
      </div>
    </section>
  );
}

function Reminders({ go, notice }) {
  const [done, setDone] = useState([true, false, false, false]);
  const rows = [["09:00", "按时吃药"], ["10:00", "公园散步 20 分钟"], ["15:20", "小英家打牌"], ["20:00", "给女儿打电话"]];
  return (
    <section className="page">
      <PageTitle title="今日提醒" subtitle="完成一项，就轻轻点一下" back={() => go("home")} />
      <div className="reminder-card">
        {rows.map(([time, text], i) => <button key={text} className={done[i] ? "done" : ""} onClick={() => { const n = [...done]; n[i] = !n[i]; setDone(n); notice(n[i] ? "已完成" : "已恢复提醒"); }}><span>{done[i] ? "完成" : "待办"}</span><time>{time}</time><b>{text}</b></button>)}
      </div>
    </section>
  );
}
