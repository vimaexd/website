"use client";
import React, {
    Fragment,
    useEffect,
    useRef,
    useState,
} from "react";
import SideBlock from "@mae/components/feature/sideblocks/Block";
import { useLanyardWS } from "use-lanyard";
import Image from "next/image";



export default function LanyardBlock({ id }: { id: `${bigint}` }) {
    const lanyard = useLanyardWS(id);

    // hooks live above the early return so their order stays stable
    const [artFailed, setArtFailed] = useState(false);

    const mediaProxyRegex = /mp:external\/.*?(http.*)/;
    const desktopMusicAppIds = [
        "409394531948298250", // musicbee
        "911790844204437504", // cider
        "886578863147192350", // cider (as apple music)
        "1165957668758900787", // feishin
        "773825528921849856"  // apple-music-discord-rpc
    ];

    const desktopMusicApp = lanyard?.activities
        .filter((a) => a.type == 2)
        .find((a) => desktopMusicAppIds.includes(a.application_id!.toString()));

    const albumArtSrc = desktopMusicApp?.assets?.large_image?.startsWith("mp:external")
        ? desktopMusicApp.assets.large_image.match(mediaProxyRegex)?.[1]
            ?.replace("https/", "https://")
        : undefined;

    // if the art fails, forget it once the song (and its art) changes
    useEffect(() => setArtFailed(false), [albumArtSrc]);

    if (!lanyard)
        return (
            <SideBlock title="system status">
                <div className='w-full h-full bg-ctp-base animate-pulse'></div>
            </SideBlock>
        );

    return (
        <Fragment>
            <SideBlock title={(lanyard.discord_status !== "offline") ? "system status" : "offline"}>
                {
                    (!desktopMusicApp && lanyard.discord_status !== "offline") && <>
                        <div className="p-2 h-full flex flex-col items-center justify-center gap-2">
                            <div className="flex justify-center items-center align-center gap-2">
                                <Image
                                    src={`https://cdn.discordapp.com/avatars/${lanyard.discord_user.id}/${lanyard.discord_user.avatar}`}
                                    alt="Profile picture"
                                    width={36}
                                    height={36}
                                    className="rounded-full"
                                    style={{
                                        maxWidth: "100%",
                                        height: "auto",
                                    }}
                                />
                                <p className="text-sm font-medium">mae is online!</p>
                            </div>
                        </div>
                    </>
                }
                {
                    (desktopMusicApp && lanyard.discord_status !== "offline") &&(
                        <div className="p-2 h-full flex flex-col items-center justify-center gap-2">
                            <div className="flex justify-center items-center align-center gap-2">
                                <Image
                                    src={`https://cdn.discordapp.com/avatars/${lanyard.discord_user.id}/${lanyard.discord_user.avatar}`}
                                    alt="Profile picture"
                                    width={24}
                                    height={24}
                                    className="rounded-full"
                                    style={{
                                        maxWidth: "100%",
                                        height: "auto",
                                    }}
                                />
                                <p className="text-xs font-medium">mae is online! she's listening to:</p>
                            </div>
                            <div className="flex justify-center items-center flex-row gap-2 p-1 min-w-0 max-w-full">
                                {albumArtSrc && !artFailed ? (
                                    <Image
                                        src={albumArtSrc}
                                        alt="Album art"
                                        width={36}
                                        height={36}
                                        className="rounded-sm shrink-0"
                                        style={{
                                            maxWidth: "100%",
                                            height: "auto",
                                        }}
                                        onError={() => setArtFailed(true)}
                                    />
                                ) : (
                                    <div className="w-9 h-9 rounded-sm shrink-0 bg-ctp-base flex items-center justify-center">
                                        <i className='bx bxs-music text-ctp-subtext0'></i>
                                    </div>
                                )}
                                <div className="flex flex-col justify-center -mt-1 min-w-0 flex-1">
                                    <ScrollingSongText>
                                        {desktopMusicApp.details ?? ""}
                                    </ScrollingSongText>
                                    <h3 className="text-xs">{desktopMusicApp.state}</h3>
                                </div>
                            </div>
                        </div>
                    )
                }
                {
                    lanyard.discord_status == "offline" && (
                    <div className="p-2 h-full flex flex-col items-center justify-center gap-2">
                        <p className="text-xs font-medium">mae is offline, she's probably resting right now!</p>
                    </div>
                    )
                }
            </SideBlock>
        </Fragment>
    );
}

function ScrollingSongText({ children }: { children: string; }) {
    const outerRef = useRef<HTMLDivElement>(null);
    const textRef = useRef<HTMLSpanElement>(null);
    const [overflow, setOverflow] = useState(0);

    useEffect(() => {
        const outer = outerRef.current;
        const text = textRef.current;
        if (!outer || !text) return;

        const measure = () =>
            setOverflow(Math.max(0, text.scrollWidth - outer.clientWidth));

        measure();

        // re-measure on container resizes
        const observer = new ResizeObserver(measure);
        observer.observe(outer);
        document.fonts?.ready.then(measure);

        return () => observer.disconnect();
    }, [children]);

    const scrolling = overflow > 0;
    const duration = Math.max(4, overflow / 20);
    const edgeFade =
        "linear-gradient(to right, transparent, black 12px, black calc(100% - 12px), transparent)";

    return (
        <div
            ref={outerRef}
            className="w-full overflow-hidden"
            style={scrolling
                ? {
                    maskImage: edgeFade,
                    WebkitMaskImage: edgeFade,
                }
                : undefined}
        >
            <span
                ref={textRef}
                className={`inline-block text-sm font-medium whitespace-nowrap ${scrolling ? "text-bounce" : ""}`}
                style={scrolling
                    ? ({
                        "--scroll-distance": `${-overflow}px`,
                        animationDuration: `${duration}s`,
                    } as React.CSSProperties)
                    : undefined}
            >
                {children}
            </span>
        </div>
    )
}
