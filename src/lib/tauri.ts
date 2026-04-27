// Mock Tauri commands for local browser development
// When running in Tauri, the real invoke() is used instead

const mockDelay = (ms: number) => new Promise((r) => setTimeout(r, ms));

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mockResponses: Record<string, (...args: any[]) => Promise<any>> = {
  detect_mmx_installation: async () => {
    await mockDelay(500);
    return "mmx-cli/1.2.0";
  },
  detect_mmx_auth: async () => {
    await mockDelay(500);
    return JSON.stringify({ authenticated: true, source: "api-key" });
  },
  login_mmx: async () => {
    await mockDelay(1000);
    return null;
  },
  exec_text_chat: async (_, args: Record<string, unknown>) => {
    await mockDelay(2000);
    const msg = (args.message as string) || "";
    // Extract topic keyword from the message
    const topicMatch = msg.match(/主题是(.+?)，/) || msg.match(/主题是(.+)/);
    const topic = topicMatch ? topicMatch[1].trim() : "远方";
    const lyrics: Record<string, string> = {
      夏日: `[Intro]\n(light percussion, acoustic guitar strumming, cicadas fading in)\n\n[Verse 1]\n(warm, laid-back, half-whispered)\n七月的风掠过发梢\n蝉鸣织成午后的外套\n冰镇西瓜红到了心跳\n你笑着说 这夏天刚刚好\n\n阳台上晾着褪色衬衫\n日记本夹着蒲公英干\n光影在墙上慢慢流转\n像我们走过的那条河岸\n\n[Pre-Chorus]\n(building, adding bass)\n谁把回忆酿成了汽水\n拧开瓶盖就冒出眼泪\n\n[Chorus]\n(full band, bright, anthemic)\n在夏日尽头等一场雨\n把所有燥热都洗去\n赤脚踩过青草地\n追那片晚霞追到天际\n在夏日尽头写一封信\n寄给明年的自己\n告诉他别忘记\n这年夏天 有人很爱你\n\n[Verse 2]\n(confident, rhythmic, slight swing)\n便利店门口七点半\n夕阳把影子拉得很长\n你说要去看海 说走就走\n公路尽头是咸咸的风口\n\n沙滩上画了两个名字\n潮水来了又走不肯停\n烟花碎在深蓝色天空\n这一刻时间 它慢慢慢慢停\n\n[Pre-Chorus]\n(building, layered harmonies)\n谁把青春存进了漂流瓶\n漂过四季才读懂曾经\n\n[Chorus]\n(most powerful, full arrangement, choir backing)\n在夏日尽头等一场雨\n把所有燥热都洗去\n赤脚踩过青草地\n追那片晚霞追到天际\n在夏日尽头写一封信\n寄给明年的自己\n告诉他别忘记\n这年夏天 有人很爱你\n\n[Bridge]\n(stripped back, solo piano + vocal, emotional)\n后来的夏天还是很热\n只是少了一个人坐在身侧\n冰箱里还留着你的那瓶可乐\n过期了 我也舍不得\n\n(building, drums re-enter gradually)\n但你说过 要笑着告别\n所以我对着天空 敬了一杯\n\n[Chorus]\n(final chorus, key change up, euphoric)\n在夏日尽头等一场雨\n把所有不舍都吹散\n光着脚丫在雨里\n像那年一样笑得忘记\n在夏日尽头许一个愿\n愿所有炎热与思念\n都变成风铃声\n叮叮当当 响过每个夏天\n\n[Outro]\n(gentle, music box melody, fading)\n叮叮当当 响过每个夏天...\n(ad-lib) 每个夏天...\n(fade out with cicadas)`,

      离别: `[Intro]\n(solo piano, reverb, rain ambience)\n\n[Verse 1]\n(gentle, restrained, intimate)\n车站的时钟走得太快\n你的背影模糊在人海\n说好不哭的嘴角在发颤\n眼泪比嘴巴更加坦白\n\n你递过来的那杯拿铁\n温度还在 人已走远\n月台上风把票根吹落\n像一片秋叶 不知飘向哪\n\n[Pre-Chorus]\n(strings entering, building tension)\n我练习了一百次再见\n真到这一刻 一个字都说不完\n\n[Chorus]\n(full arrangement, bittersweet, powerful)\n如果离别是一场漫长的雨\n我愿站在雨里不撑伞\n让每一滴都变成关于你\n让淋湿的衬衣记住这晚\n如果离别是最后一首歌\n请把副歌留给沉默\n我们之间不说再见\n只说 后来的路 要好好走\n\n[Verse 2]\n(slightly richer, cello added)\n整理房间翻到旧照片\n你比着剪刀手笑得灿烂\n冰箱贴上写的「明天见」\n明天变成了 不知哪一天\n\n城市的霓虹照不进深夜\n手机亮了又暗 没有未读\n习惯了两个人的沙发\n现在坐一个人 也不觉得空\n（骗谁呢）\n\n[Pre-Chorus]\n(building, choir hums)\n我把想你藏进每句晚安\n发出去又撤回 已成习惯\n\n[Chorus]\n(most powerful, orchestral)\n如果离别是一场漫长的雨\n我愿站在雨里不撑伞\n让每一滴都变成关于你\n让淋湿的衬衣记住这晚\n如果离别是最后一首歌\n请把副歌留给沉默\n我们之间不说再见\n只说 后来的路 要好好走\n\n[Bridge]\n(a cappella, raw emotion)\n其实我知道\n有些路注定一个人走\n有些话留在心里\n比说出来更温柔\n\n(beat drops back in, building)\n所以我把眼泪留给今晚\n明天醒来 继续向前\n\n[Final Chorus]\n(key change, hopeful, lighter touch)\n就算离别是一场漫长的雨\n雨后总会有晴天\n那些一起走过的风景\n都种在心里 四季常青\n就算离别是最后一首歌\n旋律不会真的结束\n在某个转角 某个深夜\n你会听见 我还在唱着\n\n[Outro]\n(piano solo, gradually fading)\n还在唱着...\n关于你的 每一个音符...\n(rain ambience returns, fade to silence)`,
    };

    const defaultLyrics = `[Intro]\n(atmospheric pads, soft drums building)\n\n[Verse 1]\n(warm, storytelling, moderate tempo)\n城市的灯火像星河倒映\n每扇窗户都藏着一段剧情\n我走在十二月的街头\n呼出的白雾写着${topic}的笔迹\n\n转角的咖啡店还亮着灯\n玻璃上映出陌生又熟悉的眼神\n耳机里那首歌突然暂停\n世界安静得 只剩下心跳声\n\n[Pre-Chorus]\n(building, bass drops in)\n有些路要自己走完\n才明白风景一直在身边\n\n[Chorus]\n(powerful, full band, anthemic)\n把${topic}装进行囊\n沿着光的方向一路向前\n就算迷路也不慌张\n因为每一步都是答案\n把${topic}写成歌唱\n唱给深夜还醒着的人\n你不是一个人在流浪\n这旋律会陪你到天亮\n\n[Verse 2]\n(confident, groove stronger)\n便利店的关东煮冒着热气\n深夜电台主播说 有人想你\n公交车末班已经开走\n我决定走路回家 走得很慢\n\n路灯把影子拉成一条线\n连接着过去和看不见的明天\n口袋里还有最后一颗糖\n甜味化开的瞬间 突然释然\n\n[Pre-Chorus]\n(building, harmonies layered)\n有些事不必想太多\n月亮不问赶路人为何奔波\n\n[Chorus]\n(most powerful, key change feel)\n把${topic}装进行囊\n沿着光的方向一路向前\n就算迷路也不慌张\n因为每一步都是答案\n把${topic}写成歌唱\n唱给深夜还醒着的人\n你不是一个人在流浪\n这旋律会陪你到天亮\n\n[Bridge]\n(stripped, piano + vocal only)\n如果有一天你累了\n就停下来 听听风在说什么\n那些走过的弯路\n开满了只有你能看见的花\n\n(building back up, drums gradually return)\n所以别回头 别低头\n${topic}的故事 还没有写完\n\n[Chorus]\n(final, euphoric, full choir)\n把${topic}装进行囊\n沿着光的方向一路向前\n不管明天是晴是雨\n今夜的歌只为你而唱\n把${topic}写成歌唱\n唱给每一个不肯认输的人\n黎明会穿过所有黑暗\n而你 终将抵达你的远方\n\n[Outro]\n(gentle, acoustic guitar, fading)\n终将抵达...你的远方...\n(humming melody, fade out)`;

    // Match topic to pre-written lyrics, fallback to generated template
    for (const [key, val] of Object.entries(lyrics)) {
      if (topic.includes(key)) return val;
    }
    return defaultLyrics;
  },
  exec_music_generate: async () => {
    await mockDelay(3000);
    return JSON.stringify({ file_path: "C:\\Users\\demo\\Music\\MiniMaxStudio\\mock-song.mp3", file_name: "mock-song.mp3" });
  },
  exec_music_cover: async () => {
    await mockDelay(3000);
    return JSON.stringify({ file: "mock-cover.mp3", url: "/mock-cover.mp3" });
  },
  exec_cover_preprocess: async () => {
    await mockDelay(2000);
    return "mock_feature_" + Date.now().toString(36);
  },
  get_default_music_dir: async () => {
    await mockDelay(200);
    return "C:\\Users\\demo\\Music\\MiniMaxStudio";
  },
  ensure_dir: async () => {
    await mockDelay(200);
    return null;
  },
  open_in_file_manager: async (_, args: Record<string, unknown>) => {
    await mockDelay(200);
    const path = (args?.path as string) || "";
    alert(`[Mock] 打开文件夹: ${path}\n\n（浏览器环境无法打开本地目录，Tauri 编译后可正常使用）`);
    return null;
  },
  save_api_key: async (_, args: Record<string, unknown>) => {
    await mockDelay(500);
    const key = (args?.key as string) || "";
    if (!key) throw new Error("API Key 不能为空");
    // Mock: store in localStorage for demo
    localStorage.setItem("minimax-api-key", key);
    return "ok";
  },
  download_audio: async (_, args: Record<string, unknown>) => {
    await mockDelay(1000);
    const url = (args?.url as string) || "";
    const fileName = (args?.fileName as string) || "download.mp3";
    console.log(`[Mock] 下载音频: ${url} -> ${fileName}`);
    return fileName;
  },
};

const isTauri =
  typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

export async function tauriCommand<T>(
  command: string,
  args?: Record<string, unknown>
): Promise<T> {
  if (isTauri) {
    const { invoke } = await import("@tauri-apps/api/core");
    return invoke<T>(command, args);
  }

  const handler = mockResponses[command];
  if (handler) {
    return (await handler(null, args ?? {})) as T;
  }
  throw new Error(`Unknown command: ${command}`);
}

export { isTauri };
