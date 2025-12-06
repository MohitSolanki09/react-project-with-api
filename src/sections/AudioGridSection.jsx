
import React, { useState, useRef, useEffect, useCallback } from "react";

const sanitize = (value) => (typeof value === "string" ? value.trim() : "");

// Helper function to format time in MM:SS format
const formatTime = (seconds) => {
    if (!isFinite(seconds) || isNaN(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const AudioGridSection = ({ fields }) => {
    // All hooks must be called at the top level, before any early returns
    // State for audio playback
    const [playingIndex, setPlayingIndex] = useState(null);
    const [currentTimes, setCurrentTimes] = useState({});
    const [durations, setDurations] = useState({});
    const [progress, setProgress] = useState({});
    const [isDragging, setIsDragging] = useState(null); // Track which audio is being dragged
    const audioRefs = useRef({});
    const dragRef = useRef({ index: null, startX: 0 });

    // Get cards array (handle null/undefined safely)
    const cards = fields && Array.isArray(fields.cards) ? fields.cards : [];

    // Get flag image URL from API response
    const getFlagUrl = (flag) => {
        if (!flag) return null;
        
        // Try multiple possible URL locations
        const url = 
            flag.url ||
            flag.sizes?.["2048x2048"] ||
            flag.sizes?.large ||
            flag.sizes?.["1536x1536"] ||
            flag.sizes?.medium_large ||
            flag.sizes?.medium ||
            null;
        
        return url;
    };

    // Handle play/pause
    const handlePlayPause = (index, audioUrl) => {
        if (!audioUrl) return;

        const audio = audioRefs.current[index];
        if (!audio) return;

        if (playingIndex === index) {
            // Pause current audio
            audio.pause();
            setPlayingIndex(null);
        } else {
            // Stop any currently playing audio
            if (playingIndex !== null) {
                const prevAudio = audioRefs.current[playingIndex];
                if (prevAudio) {
                    prevAudio.pause();
                    // Don't reset currentTime - allow user to resume from where they left off
                }
            }

            // Play new audio
            audio.play().catch((error) => {
                console.error("Error playing audio:", error);
                setPlayingIndex(null);
            });
            setPlayingIndex(index);
        }
    };

    // Update progress and time
    useEffect(() => {
        const updateProgress = () => {
            const newCurrentTimes = {};
            const newProgress = {};

            Object.keys(audioRefs.current).forEach((key) => {
                const audio = audioRefs.current[key];
                if (audio) {
                    const index = parseInt(key);
                    newCurrentTimes[index] = audio.currentTime;
                    
                    if (audio.duration && isFinite(audio.duration)) {
                        newProgress[index] = (audio.currentTime / audio.duration) * 100;
                    }
                }
            });

            setCurrentTimes(newCurrentTimes);
            setProgress(newProgress);
        };

        const interval = setInterval(updateProgress, 100);
        return () => clearInterval(interval);
    }, [playingIndex]);

    // Get audio file URL from API response (moved before useCallback)
    const getAudioUrl = (audioFile) => {
        if (!audioFile) return null;
        return audioFile.url || null;
    };

    // Handle audio loaded metadata
    const handleLoadedMetadata = useCallback((index, audio) => {
        if (audio.duration && isFinite(audio.duration)) {
            setDurations((prev) => ({
                ...prev,
                [index]: audio.duration,
            }));
        }
    }, []);

    // Handle audio end
    const handleEnded = useCallback((index) => {
        setPlayingIndex(null);
        setCurrentTimes((prev) => ({
            ...prev,
            [index]: 0,
        }));
        setProgress((prev) => ({
            ...prev,
            [index]: 0,
        }));
    }, []);

    // Initialize audio elements when cards change
    useEffect(() => {
        if (!cards.length) return;

        // Clean up existing audio elements
        Object.values(audioRefs.current).forEach((audio) => {
            if (audio) {
                audio.pause();
                audio.removeEventListener("loadedmetadata", () => {});
                audio.removeEventListener("ended", () => {});
                audio.src = "";
                audio.load();
            }
        });
        audioRefs.current = {};

        // Initialize new audio elements
        cards.forEach((card, index) => {
            const audioUrl = getAudioUrl(card.audio_file);
            if (audioUrl) {
                const audio = new Audio(audioUrl);
                audio.addEventListener("loadedmetadata", () =>
                    handleLoadedMetadata(index, audio)
                );
                audio.addEventListener("ended", () => handleEnded(index));
                audioRefs.current[index] = audio;
            }
        });

        // Cleanup on unmount
        return () => {
            Object.values(audioRefs.current).forEach((audio) => {
                if (audio) {
                    audio.pause();
                    audio.removeEventListener("loadedmetadata", () => {});
                    audio.removeEventListener("ended", () => {});
                    audio.src = "";
                    audio.load();
                }
            });
        };
    }, [cards, handleLoadedMetadata, handleEnded]);

    // Calculate progress from event position (works for both mouse and touch)
    const calculateProgress = useCallback((index, clientX, progressTrack) => {
        const audio = audioRefs.current[index];
        if (!audio || !audio.duration) return;

        const rect = progressTrack.getBoundingClientRect();
        const x = clientX - rect.left;
        const percentage = Math.max(0, Math.min(1, x / rect.width));
        const newTime = percentage * audio.duration;

        audio.currentTime = newTime;
        setCurrentTimes((prev) => ({
            ...prev,
            [index]: newTime,
        }));
        setProgress((prev) => ({
            ...prev,
            [index]: percentage * 100,
        }));
    }, []);

    // Handle progress bar click
    const handleProgressClick = (index, e) => {
        // Only handle click if not dragging
        if (isDragging === index) return;
        calculateProgress(index, e.clientX, e.currentTarget);
    };

    // Mouse drag handlers
    const handleMouseDown = (index, e) => {
        e.preventDefault();
        setIsDragging(index);
        dragRef.current = { index, startX: e.clientX };
        calculateProgress(index, e.clientX, e.currentTarget);
    };

    const handleMouseMove = useCallback((e) => {
        if (isDragging === null) return;
        const index = isDragging;
        const progressTrack = document.querySelector(
            `.audio-card[data-card-index="${index}"] .audio-progress-track`
        );
        if (progressTrack) {
            calculateProgress(index, e.clientX, progressTrack);
        }
    }, [isDragging, calculateProgress]);

    const handleMouseUp = useCallback(() => {
        setIsDragging(null);
        dragRef.current = { index: null, startX: 0 };
    }, []);

    // Touch drag handlers
    const handleTouchStart = (index, e) => {
        e.preventDefault();
        const touch = e.touches[0];
        setIsDragging(index);
        dragRef.current = { index, startX: touch.clientX };
        calculateProgress(index, touch.clientX, e.currentTarget);
    };

    const handleTouchMove = useCallback((e) => {
        if (isDragging === null) return;
        e.preventDefault();
        const touch = e.touches[0];
        const index = isDragging;
        const progressTrack = document.querySelector(
            `.audio-card[data-card-index="${index}"] .audio-progress-track`
        );
        if (progressTrack) {
            calculateProgress(index, touch.clientX, progressTrack);
        }
    }, [isDragging, calculateProgress]);

    const handleTouchEnd = useCallback(() => {
        setIsDragging(null);
        dragRef.current = { index: null, startX: 0 };
    }, []);

    // Add global event listeners for dragging
    useEffect(() => {
        if (isDragging !== null) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            document.addEventListener('touchmove', handleTouchMove, { passive: false });
            document.addEventListener('touchend', handleTouchEnd);
            document.addEventListener('touchcancel', handleTouchEnd);
        }

        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
            document.removeEventListener('touchmove', handleTouchMove);
            document.removeEventListener('touchend', handleTouchEnd);
            document.removeEventListener('touchcancel', handleTouchEnd);
        };
    }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);

    // Early returns after all hooks
    if (!fields) return null;
    if (!cards.length) return null;

    return (
        <section className="audio-grid">
            <div className="canvas">
                <div className="audio-grid-inner">
                    {cards.map((card, index) => {
                        const title = sanitize(card.title);
                        const subtitle = sanitize(card.subtitle);
                        const flagUrl = getFlagUrl(card.flag);
                        const audioUrl = getAudioUrl(card.audio_file);
                        const isPlaying = playingIndex === index;
                        const currentTime = currentTimes[index] || 0;
                        const duration = durations[index] || 0;
                        const progressPercent = progress[index] || 0;

                        if (!title && !subtitle) return null;

                        return (
                            <div
                                className="audio-card"
                                key={index}
                                data-card-index={index}
                            >
                                <div className="left">
                                    {/* FLAG IMAGE BLOCK (inside play-btn as in your HTML) */}
                                    <div
                                        className={`play-btn ${index === 0 ? "first" : ""} ${isPlaying ? "playing" : ""}`}
                                        onClick={() => handlePlayPause(index, audioUrl)}
                                        style={{ cursor: audioUrl ? "pointer" : "default" }}
                                        role="button"
                                        tabIndex={audioUrl ? 0 : -1}
                                        onKeyDown={(e) => {
                                            if (audioUrl && (e.key === "Enter" || e.key === " ")) {
                                                e.preventDefault();
                                                handlePlayPause(index, audioUrl);
                                            }
                                        }}
                                    >
                                        {flagUrl ? (
                                            <img
                                                src={flagUrl}
                                                alt={card.flag?.alt || title || "Audio Tour Flag"}
                                                style={{
                                                    width: "100%",
                                                    height: "100%",
                                                    objectFit: "cover",
                                                    display: "block"
                                                }}
                                                onError={(e) => {
                                                    console.error("Flag image failed to load:", flagUrl);
                                                    e.target.style.display = "none";
                                                }}
                                            />
                                        ) : (
                                            <i className={`fa-solid ${isPlaying ? "fa-pause" : "fa-play"}`} />
                                        )}
                                    </div>

                                    <div className="text">
                                        {/* title + subtitle + share icon */}
                                        <div className="card-head">
                                            <div className="card-text">
                                                {title && <h3>{title}</h3>}
                                                {subtitle && <p>{subtitle}</p>}
                                            </div>

                                            <div className="icons">
                                                {/* Share icon (same as your HTML) */}
                                                <svg
                                                    width="22"
                                                    height="19"
                                                    viewBox="0 0 22 19"
                                                    fill="none"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                >
                                                    <path
                                                        d="M8.04166 1.75H7C4.05372 1.75 2.58058 1.75 1.66529 2.62868C0.75 3.50736 0.75 4.92157 0.75 7.75V11.75C0.75 14.5784 0.75 15.9926 1.66529 16.8713C2.58058 17.75 4.05372 17.75 7 17.75H11.2066C14.1529 17.75 15.626 17.75 16.5413 16.8713C17.1343 16.302 17.3431 15.5079 17.4166 14.25"
                                                        stroke="#777E91"
                                                        strokeWidth="1.5"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                    <path
                                                        d="M14.8127 4.25V1.10355C14.8127 0.90829 14.9776 0.75 15.181 0.75C15.2786 0.75 15.3723 0.78725 15.4414 0.85355L20.1735 5.39645C20.4094 5.62282 20.5418 5.92986 20.5418 6.25C20.5418 6.57014 20.4094 6.87718 20.1735 7.10355L15.4414 11.6464C15.3723 11.7128 15.2786 11.75 15.181 11.75C14.9776 11.75 14.8127 11.5917 14.8127 11.3964V8.25H11.7617C7.521 8.25 5.9585 11.75 5.9585 11.75V9.25C5.9585 6.48858 8.29035 4.25 11.1668 4.25H14.8127Z"
                                                        stroke="#777E91"
                                                        strokeWidth="1.5"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                            </div>
                                        </div>

                                        {/* PLAY LINE + TIME PILL */}
                                        <div className="audio-progress-row">
                                            <div className="icn-flex">
                                                {/* small play icon */}
                                                <div
                                                    className="audio-play-icon"
                                                    onClick={() => handlePlayPause(index, audioUrl)}
                                                    style={{ cursor: audioUrl ? "pointer" : "default" }}
                                                >
                                                    <i className={`fa-solid ${isPlaying ? "fa-pause" : "fa-play"}`} />
                                                </div>

                                                {/* bar + knob */}
                                                <div
                                                    className={`audio-progress-track ${isDragging === index ? 'dragging' : ''}`}
                                                    onClick={(e) => handleProgressClick(index, e)}
                                                    onMouseDown={(e) => handleMouseDown(index, e)}
                                                    onTouchStart={(e) => handleTouchStart(index, e)}
                                                    style={{ 
                                                        cursor: audioUrl ? "pointer" : "default",
                                                        touchAction: "none",
                                                        userSelect: "none",
                                                        WebkitUserSelect: "none"
                                                    }}
                                                >
                                                    <div
                                                        className="audio-progress-fill"
                                                        style={{ width: `${progressPercent}%` }}
                                                    />
                                                    <div
                                                        className="audio-progress-knob"
                                                        style={{ left: `${progressPercent}%` }}
                                                    />
                                                </div>
                                            </div>

                                            <div className="audio-time-pill">
                                                {formatTime(currentTime)} / {formatTime(duration)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default AudioGridSection;
