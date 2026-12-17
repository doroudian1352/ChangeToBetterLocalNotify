import { useEffect, useState } from "react";
import { Image, Text, TextInput, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../types/NavigateParam";
import { api } from "../../wellbeing/api";
import {
  needs,
  type NeedCode,
  type Options,
  type VideoItem,
} from "../../wellbeing/model";
import VideoModal from "../Skill/VideoModal";
import { Button, Card, ErrorNotice, Glyph, Loading, Page, colors, s } from "../Wellbeing/UI";
import logger from "src/logger";
export default function Media({
  route,
  navigation,
}: NativeStackScreenProps<RootStackParamList, "Media">) {
  const params = route.params ?? {};
  const [need, setNeed] = useState<NeedCode | undefined>(
    params.helpNeed,
  );
  const [options, setOptions] = useState<Options>();
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [selected, setSelected] = useState<VideoItem>();
  const [playing, setPlaying] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    logger.info("Media screen initialized with params:", route.params);
    setNeed(params.helpNeed);
    setSelected(undefined);
    setPlaying(false);
  }, [route.params]);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setVideos([]);
    void Promise.all([
      api.videos(params.videoId ? undefined : need),
      api.options(),
    ])
      .then(([rows, lookups]) => {
        if (!active) return;
        setVideos(rows);
        setOptions(lookups);
        if (params.videoId) {
          const item = rows.find((v) => v.id === params.videoId);
          if (!item) throw new Error("This video is no longer available.");
          setSelected(item);
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [need, params.videoId, retry]);
  const needId =
    options?.helpNeeds.find((n) => n.code === need)?.id ??
    params.helpNeedId;
  const rows = videos.filter(
    (v) =>
      !search.trim() ||
      `${v.title} ${v.shortDescription ?? ""}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  return (
    <Page
      companion="videos"
      accent="green"
      iconColor="#ea580c"
      icon="play-circle-outline"
      title="Press play. Find a new perspective."
      subtitle="A fresh idea. A small step forward."
    >
      {selected ? (
        <Card accent="orange">
          <Text style={s.heading}>{selected.title}</Text>
          {!!selected.durationSeconds && (
            <Text style={s.muted}>
              {Math.ceil(selected.durationSeconds / 60)} min
            </Text>
          )}
          <Button backgroundColor={colors.orange} foregroundColor="#FFFFFF" icon="play-circle-outline" label="Play video" onPress={() => setPlaying(true)} />
          {!!selected.takeaway && (
            <>
              <Text style={s.heading}>One idea to take with you</Text>
              <Text style={s.text}>{selected.takeaway}</Text>
            </>
          )}
          <Button
            secondary
            icon="pencil-outline"
            label="Write about this"
            onPress={() =>
              navigation.navigate("Writing", {
                sourceUsefulDataId: selected.id,
                helpNeedId: needId,
                prompt:
                  "What stood out to you? How might it fit into your day?",
              })
            }
          />
          <Button
            secondary
            icon="bell-plus-outline"
            label="Remind me to watch"
            onPress={() =>
              navigation.navigate("NotificationScreen", {
                title: selected.title,
                target: {
                  actionType: "WatchVideo",
                  usefulDataId: selected.id,
                  helpNeedId: needId,
                },
              })
            }
          />
          <Button
            secondary
            icon="view-grid-outline"
            label="Browse videos"
            onPress={() => {
              setSelected(undefined);
              navigation.setParams({ videoId: undefined });
            }}
          />
        </Card>
      ) : (
        <>
          <View style={s.row}>
            <Button
              secondary={!!need}
              icon="view-grid-outline"
              label="All videos"
              onPress={() => setNeed(undefined)}
            />
            {needs.map((n) => (
              <Button
                key={n.code}
                secondary={need !== n.code}
                icon={n.code === "clear-my-mind" ? "head-lightbulb-outline" : n.code === "feel-calmer" ? "weather-sunset" : "rocket-launch-outline"}
                label={n.title}
                onPress={() => setNeed(n.code)}
              />
            ))}
          </View>
          <TextInput
            style={s.input}
            accessibilityLabel="Search videos"
            placeholder="Search videos"
            value={search}
            onChangeText={setSearch}
          />
          {!loading && !error && rows.length === 0 && (
            <Text style={s.text}>
              No videos match yet. Try another category or browse all videos.
            </Text>
          )}
          {rows.map((video) => (
            <Card key={video.id} accent="orange">
              <View style={{ borderRadius: 16, overflow: "hidden", backgroundColor: colors.gold }}>
              {video.dataImageUrl ? (
                <Image
                  source={{ uri: video.dataImageUrl }}
                  style={{ height: 160, width: "100%", borderRadius: 12 }}
                  resizeMode="cover"
                />
              ) : <View style={{ height: 150, alignItems: "center", justifyContent: "center" }}><Glyph name="motion-play-outline" size={64} /></View>}
              <View pointerEvents="none" style={{ position: "absolute", right: 12, bottom: 12, borderRadius: 24, padding: 10, backgroundColor: colors.orange }}><Glyph name="play" color="#FFFFFF" size={26} /></View>
              </View>
              <Text style={s.heading}>{video.title}</Text>
              {!!video.durationSeconds && (
                <Text style={s.muted}>
                  {Math.ceil(video.durationSeconds / 60)} min
                </Text>
              )}
              {!!video.shortDescription?.trim() && !['undefined', 'null'].includes(video.shortDescription.trim().toLowerCase()) && (
                <Text style={s.text}>{video.shortDescription.trim()}</Text>
              )}
              <Button icon="play-circle-outline" label="Watch & explore" backgroundColor={colors.orange} foregroundColor="#FFFFFF" onPress={() => setSelected(video)} />
            </Card>
          ))}
        </>
      )}
      {loading && <Loading />}
      <ErrorNotice error={error} retry={() => setRetry((v) => v + 1)} />
      {playing && selected && (
        <VideoModal visible item={selected} onClose={() => setPlaying(false)} />
      )}
    </Page>
  );
}
