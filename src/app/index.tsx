import {
  Ionicons,
  MaterialCommunityIcons,
  MaterialIcons,
} from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import * as ImagePicker from "expo-image-picker";
import * as MediaLibrary from "expo-media-library";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// --- SKIA IMPORTS ---
import {
  Canvas,
  Fill,
  Group,
  ImageShader,
  Shader,
  Skia,
  useImage,
} from "@shopify/react-native-skia";

// --- PROJECT IMPORTS ---
import { CROP_RATIOS, LUT_FILTERS, RatioItem } from "../constants/LUT_data";
import { lutRuntimeEffect } from "../shaders/unifiedShader";
import { COLORS } from "../styles/theme";

type ActiveTab = "filter" | "edit" | "crop";
type BrandType = "Original" | "Agfa" | "Eastman" | "Fujifilm" | "Kodak";
type ToolType = "strength" | "brightness" | "contrast" | "saturation";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const FILTER_CARD_WIDTH = 82;

export default function App() {
  const [inputLocalUri, setInputLocalUri] = useState<string | null>(null);
  const [selectedFilterId, setSelectedFilterId] = useState<string>("neutral");
  const [selectedBrand, setSelectedBrand] = useState<BrandType>("Original");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isComparingOriginal, setIsComparingOriginal] =
    useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<ActiveTab>("filter");
  const [activeTool, setActiveTool] = useState<ToolType>("strength");

  // Các giá trị State Tinh chỉnh hình ảnh
  const [filterStrength, setFilterStrength] = useState<number>(1.0);
  const [brightness, setBrightness] = useState<number>(0.0);
  const [contrast, setContrast] = useState<number>(1.0);
  const [saturation, setSaturation] = useState<number>(1.0);

  // Quản lý tỉ lệ Crop hình ảnh
  const [selectedRatioId, setSelectedRatioId] = useState<string>("free");
  const [currentRatioValue, setCurrentRatioValue] =
    useState<RatioItem["value"]>("free");

  // Quản lý cử chỉ hình học (Pan/Zoom/Rotation)
  const [translateX, setTranslateX] = useState<number>(0);
  const [translateY, setTranslateY] = useState<number>(0);
  const [scale, setScale] = useState<number>(1);
  const [rotationAngle, setRotationAngle] = useState<number>(0);

  const [canvasSize, setCanvasSize] = useState({
    width: SCREEN_WIDTH - 40,
    height: (SCREEN_WIDTH - 40) * 1.2,
  });
  const [originalImageRatio, setOriginalImageRatio] = useState<number>(1);
  const [lutDimensions, setLutDimensions] = useState({ w: 512, h: 512 });

  const flatListRef = useRef<FlatList>(null);
  const lastPanOffset = useRef({ x: 0, y: 0 });
  const lastScale = useRef(1);

  // FIX CHÍ MẠNG: Dùng useRef độc lập để quản lý khoảng cách Pinch hai ngón tay an toàn
  const initialPinchDistRef = useRef<number | null>(null);

  const skiaOriginalImage = useImage(inputLocalUri);
  const currentFilter = LUT_FILTERS.find((f) => f.id === selectedFilterId);
  const skiaLutImage = useImage(currentFilter?.assetSource);

  const filteredFilters = LUT_FILTERS.filter(
    (item) => item.id === "neutral" || item.brand === selectedBrand,
  );

  // Khởi tạo bộ bắt cử chỉ di chuyển và thu phóng ảnh bằng ngón tay
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        lastPanOffset.current = { x: translateX, y: translateY };
        lastScale.current = scale;
      },
      onPanResponderMove: (evt, gestureState) => {
        if (evt.nativeEvent.touches.length === 1) {
          setTranslateX(lastPanOffset.current.x + gestureState.dx);
          setTranslateY(lastPanOffset.current.y + gestureState.dy);
        } else if (evt.nativeEvent.touches.length === 2) {
          const touch1 = evt.nativeEvent.touches[0];
          const touch2 = evt.nativeEvent.touches[1];
          const currentDist = Math.hypot(
            touch1.pageX - touch2.pageX,
            touch1.pageY - touch2.pageY,
          );

          if (initialPinchDistRef.current === null) {
            initialPinchDistRef.current = currentDist;
          } else {
            const pinchScale = currentDist / initialPinchDistRef.current;
            const newScale = Math.max(
              0.5,
              Math.min(6, lastScale.current * pinchScale),
            );
            setScale(newScale);
          }
        }
      },
      onPanResponderRelease: () => {
        initialPinchDistRef.current = null;
      },
    }),
  ).current;

  // Tính toán khung hình Preview dựa theo tỉ lệ Crop chọn trên giao diện
  useEffect(() => {
    if (skiaOriginalImage) {
      const imgRatio = skiaOriginalImage.width() / skiaOriginalImage.height();
      setOriginalImageRatio(imgRatio);

      let targetRatio = imgRatio;
      if (currentRatioValue === "1_1") targetRatio = 1;
      else if (currentRatioValue === "4_5") targetRatio = 4 / 5;
      else if (currentRatioValue === "3_4") targetRatio = 3 / 4;
      else if (currentRatioValue === "2_3") targetRatio = 2 / 3;
      else if (currentRatioValue === "9_16") targetRatio = 9 / 16;

      const maxWidth = SCREEN_WIDTH - 40;
      const maxHeight = SCREEN_WIDTH * 1.1;

      let width = maxWidth;
      let height = maxWidth / targetRatio;

      if (height > maxHeight) {
        height = maxHeight;
        width = maxHeight * targetRatio;
      }

      setCanvasSize({ width, height });
    }
  }, [skiaOriginalImage, currentRatioValue]);

  useEffect(() => {
    if (skiaLutImage) {
      setLutDimensions({ w: skiaLutImage.width(), h: skiaLutImage.height() });
    }
  }, [skiaLutImage]);

  useEffect(() => {
    setInputLocalUri(
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop",
    );
  }, []);

  const handleFilterSelect = (id: string, index: number) => {
    setSelectedFilterId(id);
    if (flatListRef.current) {
      const listWidth = SCREEN_WIDTH;
      const itemOffset = index * FILTER_CARD_WIDTH + 16;
      const centerOffset = itemOffset - listWidth / 2 + FILTER_CARD_WIDTH / 2;
      flatListRef.current.scrollToOffset({
        offset: Math.max(0, centerOffset),
        animated: true,
      });
    }
  };

  const handleRotateImage = () => {
    setRotationAngle((prev) => (prev + 90) % 360);
  };

  const pickImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("Thông báo", "Cần quyền truy cập thư viện để chỉnh ảnh!");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 1,
    });
    if (!result.canceled && result.assets[0].uri) {
      setInputLocalUri(result.assets[0].uri);
      setSelectedFilterId("neutral");
      setCurrentRatioValue("free");
      setSelectedRatioId("free");
      setFilterStrength(1.0);
      setBrightness(0.0);
      setContrast(1.0);
      setSaturation(1.0);
      setTranslateX(0);
      setTranslateY(0);
      setScale(1);
      setRotationAngle(0);
    }
  };

  const handleDownload = async () => {
    if (!skiaOriginalImage) return;
    try {
      setIsProcessing(true);

      const origW = skiaOriginalImage.width();
      const origH = skiaOriginalImage.height();

      let targetRatio = origW / origH;
      if (currentRatioValue === "1_1") targetRatio = 1;
      else if (currentRatioValue === "4_5") targetRatio = 4 / 5;
      else if (currentRatioValue === "3_4") targetRatio = 3 / 4;
      else if (currentRatioValue === "2_3") targetRatio = 2 / 3;
      else if (currentRatioValue === "9_16") targetRatio = 9 / 16;

      let outW = origW;
      let outH = origW / targetRatio;
      if (outH > origH) {
        outH = origH;
        outW = origH * targetRatio;
      }

      const offscreenSurface = Skia.Surface.MakeRasterN32Premul(
        Math.round(outW),
        Math.round(outH),
      );
      if (!offscreenSurface) throw new Error("Không thể cấp phát bộ nhớ GPU.");

      const canvas = offscreenSurface.getCanvas();
      const paint = Skia.Paint();

      const scaleXFactor = outW / canvasSize.width;
      const scaleYFactor = outH / canvasSize.height;
      const finalFactor = Math.max(scaleXFactor, scaleYFactor);

      canvas.save();

      canvas.translate(outW / 2, outH / 2);
      canvas.rotate((rotationAngle * Math.PI) / 180, 0, 0);
      canvas.scale(scale * finalFactor, scale * finalFactor);
      canvas.translate(
        (translateX * scaleXFactor) / finalFactor,
        (translateY * scaleYFactor) / finalFactor,
      );
      canvas.translate(-canvasSize.width / 2, -canvasSize.height / 2);

      const lutW = lutDimensions.w;
      const lutH = lutDimensions.h;
      const totalPixels = lutW * lutH;
      const isHald = lutW === 1728 || lutW === 4096 ? 1.0 : 0.0;
      const cellDim = Math.round(Math.pow(totalPixels, 1 / 3)) || 64;
      const gridCols = isHald === 1.0 ? 1 : lutW / cellDim;

      const origShader = skiaOriginalImage.makeShaderOptions(
        Skia.TileMode.Clamp,
        Skia.TileMode.Clamp,
        Skia.FilterMode.Linear,
        Skia.MipmapMode.None,
      );

      if (selectedFilterId !== "neutral" && skiaLutImage) {
        const lutShader = skiaLutImage.makeShaderOptions(
          Skia.TileMode.Clamp,
          Skia.TileMode.Clamp,
          Skia.FilterMode.Linear,
          Skia.MipmapMode.None,
        );
        paint.setShader(
          lutRuntimeEffect.makeShader(
            [
              cellDim,
              gridCols,
              lutW,
              lutH,
              isHald,
              filterStrength,
              brightness,
              contrast,
              saturation,
            ],
            [origShader, lutShader],
          ),
        );
      } else {
        const emptyLutTexture = Skia.Image.MakeFromEncoded(
          Skia.Data.fromBytes(new Uint8Array([])),
        )!;
        const dummyShader = emptyLutTexture.makeShaderOptions(
          Skia.TileMode.Clamp,
          Skia.TileMode.Clamp,
          Skia.FilterMode.Linear,
          Skia.MipmapMode.None,
        );
        paint.setShader(
          lutRuntimeEffect.makeShader(
            [64, 8, 512, 512, 0.0, 0.0, brightness, contrast, saturation],
            [origShader, dummyShader],
          ),
        );
      }

      canvas.drawRect(
        { x: 0, y: 0, width: canvasSize.width, height: canvasSize.height },
        paint,
      );
      canvas.restore();
      offscreenSurface.flush();

      const snapshot = offscreenSurface.makeImageSnapshot();
      const encodedData = snapshot.encodeToData(Skia.ImageFormat.JPEG, 98);
      if (!encodedData) throw new Error("Mã hóa nhị phân thất bại.");

      const bytes = encodedData.getUint8Array();
      const localTmpUri = `${Skia.CachesFolder}/highresPro_output.jpg`;
      await Skia.File.WriteAllBytes(localTmpUri, bytes);

      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Từ chối", "Cần cấp quyền để lưu ảnh vào máy.");
        return;
      }

      await MediaLibrary.saveToLibraryAsync(localTmpUri);
      Alert.alert(
        "Thành công 🎉",
        "Ảnh độ phân giải cao đã được lưu vào album ảnh của thiết bị!",
      );
    } catch (error) {
      console.error(error);
      Alert.alert("Lỗi xuất ảnh", "Không thể xử lý xuất file chất lượng cao.");
    } finally {
      setIsProcessing(false);
    }
  };

  const getActiveSliderValue = () => {
    if (activeTool === "strength") return filterStrength;
    if (activeTool === "brightness") return brightness;
    if (activeTool === "contrast") return contrast;
    if (activeTool === "saturation") return saturation;
    return 0;
  };

  const getSliderConfig = () => {
    if (activeTool === "brightness") return { min: -0.5, max: 0.5 };
    if (activeTool === "contrast") return { min: 0.5, max: 1.5 };
    if (activeTool === "saturation") return { min: 0.0, max: 2.0 };
    return { min: 0.0, max: 1.0 };
  };

  const handleSliderValueChange = (value: number) => {
    if (activeTool === "strength") setFilterStrength(value);
    if (activeTool === "brightness") setBrightness(value);
    if (activeTool === "contrast") setContrast(value);
    if (activeTool === "saturation") setSaturation(value);
  };

  const getCurrentToolValueDisplay = () => {
    if (activeTool === "strength")
      return `${Math.round(filterStrength * 100)}%`;
    if (activeTool === "brightness")
      return `${brightness > 0 ? "+" : ""}${Math.round(brightness * 100)}`;
    if (activeTool === "contrast") return `x${contrast.toFixed(2)}`;
    if (activeTool === "saturation") return `${Math.round(saturation * 100)}%`;
    return "";
  };

  const sliderConfig = getSliderConfig();

  return (
    <View style={styles.container}>
      <StatusBar style="light" translucent backgroundColor="transparent" />

      {/* 1. THANH HEADER ĐIỀU HƯỚNG TỐI GIẢN */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.pickImageButton} onPress={pickImage}>
          <Ionicons
            name="image-outline"
            size={18}
            color={COLORS.text}
            style={{ marginRight: 6 }}
          />
          <Text style={styles.buttonText}>Chọn ảnh</Text>
        </TouchableOpacity>
        {inputLocalUri && (
          <TouchableOpacity
            style={styles.downloadIconAction}
            onPress={handleDownload}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="download-outline" size={22} color="#fff" />
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* 2. KHU VỰC TRƯNG BÀY TÁC PHẨM (SKIA CONTAINER) */}
      <View style={styles.imageContainer}>
        {inputLocalUri ? (
          <View
            {...panResponder.panHandlers}
            style={[
              styles.cropFrameContainer,
              { width: canvasSize.width, height: canvasSize.height },
            ]}
          >
            {skiaOriginalImage ? (
              (() => {
                const lutW = lutDimensions.w;
                const lutH = lutDimensions.h;
                const totalPixels = lutW * lutH;
                const isHald = lutW === 1728 || lutW === 4096 ? 1.0 : 0.0;
                const cellDim = Math.round(Math.pow(totalPixels, 1 / 3)) || 64;
                const gridCols = isHald === 1.0 ? 1 : lutW / cellDim;

                return (
                  <Canvas style={StyleSheet.absoluteFill}>
                    <Group
                      matrix={(() => {
                        const matrix = Skia.Matrix();
                        matrix.translate(
                          canvasSize.width / 2,
                          canvasSize.height / 2,
                        );
                        matrix.rotate((rotationAngle * Math.PI) / 180);
                        matrix.scale(scale, scale);
                        matrix.translate(translateX, translateY);
                        matrix.translate(
                          -canvasSize.width / 2,
                          -canvasSize.height / 2,
                        );
                        return matrix;
                      })()}
                    >
                      <Fill>
                        {selectedFilterId !== "neutral" &&
                        skiaLutImage &&
                        !isComparingOriginal ? (
                          <Shader
                            key="unified-shader-active"
                            source={lutRuntimeEffect}
                            uniforms={{
                              cellDim,
                              gridCols,
                              lutW,
                              lutH,
                              isHaldClut: isHald,
                              strength: filterStrength,
                              brightness,
                              contrast,
                              saturation,
                            }}
                          >
                            <ImageShader
                              image={skiaOriginalImage}
                              fit="cover"
                              rect={{
                                x: 0,
                                y: 0,
                                width: canvasSize.width,
                                height: canvasSize.height,
                              }}
                            />
                            <ImageShader image={skiaLutImage} />
                          </Shader>
                        ) : (
                          <Shader
                            key="unified-shader-neutral"
                            source={lutRuntimeEffect}
                            uniforms={{
                              cellDim: 64,
                              gridCols: 8,
                              lutW: 512,
                              lutH: 512,
                              isHaldClut: 0.0,
                              strength: 0.0,
                              brightness,
                              contrast,
                              saturation,
                            }}
                          >
                            <ImageShader
                              image={skiaOriginalImage}
                              fit="cover"
                              rect={{
                                x: 0,
                                y: 0,
                                width: canvasSize.width,
                                height: canvasSize.height,
                              }}
                            />
                            <ImageShader image={skiaOriginalImage} />
                          </Shader>
                        )}
                      </Fill>
                    </Group>
                  </Canvas>
                );
              })()
            ) : (
              <ActivityIndicator size="large" color={COLORS.primary} />
            )}

            {currentRatioValue !== "free" && (
              <View style={styles.visualBorderOverlay} pointerEvents="none" />
            )}
          </View>
        ) : (
          <Text style={styles.hintText}>
            Vui lòng chọn một bức ảnh để bắt đầu
          </Text>
        )}

        {inputLocalUri &&
          selectedFilterId !== "neutral" &&
          activeTab === "filter" && (
            <TouchableOpacity
              style={styles.compareIconButton}
              activeOpacity={1}
              onPressIn={() => setIsComparingOriginal(true)}
              onPressOut={() => setIsComparingOriginal(false)}
            >
              <MaterialCommunityIcons name="compare" size={20} color="#fff" />
            </TouchableOpacity>
          )}
      </View>

      {/* 3. BẢNG ĐIỀU KHIỂN PANEL CONTROL */}
      <View style={styles.toolbarContainer}>
        {inputLocalUri && activeTab !== "crop" && (
          <View style={styles.sliderSimulationWrapper}>
            <View style={styles.sliderTextHeader}>
              <Text style={styles.sliderParamName}>
                {activeTool.toUpperCase()}
              </Text>
              <Text style={styles.sliderParamValueрам}>
                {getCurrentToolValueDisplay()}
              </Text>
            </View>
            <Slider
              style={styles.actualSliderComponent}
              minimumValue={sliderConfig.min}
              maximumValue={sliderConfig.max}
              value={getActiveSliderValue()}
              onValueChange={handleSliderValueChange}
              minimumTrackTintColor={COLORS.primary}
              maximumTrackTintColor="rgba(255, 255, 255, 0.15)"
              thumbTintColor="#FFFFFF"
            />
          </View>
        )}

        {activeTab === "filter" && (
          <View style={styles.tabContentContainer}>
            <View style={styles.brandSelectorRow}>
              {(
                [
                  "Original",
                  "Agfa",
                  "Eastman",
                  "Fujifilm",
                  "Kodak",
                ] as BrandType[]
              ).map((b) => (
                <TouchableOpacity
                  key={b}
                  onPress={() => setSelectedBrand(b)}
                  style={[
                    styles.brandTabBtn,
                    selectedBrand === b && styles.brandTabActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.brandTabText,
                      selectedBrand === b && styles.brandTabTextActive,
                    ]}
                  >
                    {b}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <FlatList
              ref={flatListRef}
              data={filteredFilters}
              renderItem={({ item, index }) => {
                const isSelected = item.id === selectedFilterId;
                return (
                  <TouchableOpacity
                    style={[
                      styles.filterCard,
                      isSelected && styles.filterCardSelected,
                    ]}
                    onPress={() => handleFilterSelect(item.id, index)}
                  >
                    <View
                      style={[
                        styles.filterThumbnailCircle,
                        isSelected && styles.thumbnailSelected,
                        {
                          backgroundColor: isSelected ? COLORS.primary : "#222",
                        },
                      ]}
                    />
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.filterName,
                        isSelected && styles.filterNameSelected,
                      ]}
                    >
                      {item.name}
                    </Text>
                  </TouchableOpacity>
                );
              }}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 6 }}
            />
          </View>
        )}

        {activeTab === "edit" && (
          <View style={styles.tabContentContainer}>
            <View style={styles.toolsGridContainer}>
              {(
                [
                  { id: "strength", name: "Cường độ", icon: "blur-on" },
                  { id: "brightness", name: "Độ sáng", icon: "brightness-6" },
                  { id: "contrast", name: "Tương phản", icon: "曝光" },
                  { id: "saturation", name: "Bão hòa", icon: "color-lens" },
                ] as { id: ToolType; name: string; icon: string }[]
              ).map((tool) => {
                const isSelected = activeTool === tool.id;
                return (
                  <TouchableOpacity
                    key={tool.id}
                    style={[
                      styles.toolSelectCard,
                      isSelected && styles.toolSelectCardActive,
                    ]}
                    onPress={() => setActiveTool(tool.id)}
                  >
                    <MaterialIcons
                      name={
                        tool.id === "contrast" ? "tonality" : (tool.icon as any)
                      }
                      size={20}
                      color={isSelected ? COLORS.primary : "#AEAEB2"}
                    />
                    <Text
                      style={[
                        styles.toolSelectText,
                        isSelected && styles.toolSelectTextActive,
                      ]}
                    >
                      {tool.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {activeTab === "crop" && (
          <View style={styles.tabContentContainer}>
            <View style={styles.cropModeOptionsPanel}>
              <TouchableOpacity
                style={styles.rotateActionCornerBtn}
                onPress={handleRotateImage}
              >
                <MaterialIcons
                  name="rotate-90-degrees-ccw"
                  size={20}
                  color="#FFF"
                />
                <Text style={styles.rotateActionText}>Xoay 90°</Text>
              </TouchableOpacity>

              <View style={styles.dividerVerticalLine} />

              <FlatList
                data={CROP_RATIOS}
                renderItem={({ item }) => {
                  const isSelected = item.id === selectedRatioId;
                  return (
                    <TouchableOpacity
                      style={[
                        styles.cropRatioCard,
                        isSelected && styles.cropRatioCardActive,
                      ]}
                      onPress={() => {
                        setSelectedRatioId(item.id);
                        setCurrentRatioValue(item.value);
                      }}
                    >
                      <MaterialCommunityIcons
                        name={
                          item.value === "1_1" ? "crop-square" : "crop-free"
                        }
                        size={16}
                        color={isSelected ? COLORS.primary : "#FFF"}
                      />
                      <Text
                        style={[
                          styles.cropRatioText,
                          isSelected && styles.cropRatioTextActive,
                        ]}
                      >
                        {item.name}
                      </Text>
                    </TouchableOpacity>
                  );
                }}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                  paddingLeft: 10,
                  alignItems: "center",
                }}
              />
            </View>
          </View>
        )}

        {/* MAIN FOOTER TABS MENU */}
        <View style={styles.tabBarNavigator}>
          <TouchableOpacity
            style={[
              styles.tabButton,
              activeTab === "filter" && styles.tabButtonActive,
            ]}
            onPress={() => setActiveTab("filter")}
          >
            <MaterialIcons
              name="photo-filter"
              size={18}
              color={activeTab === "filter" ? COLORS.primary : "#8E8E93"}
            />
            <Text
              style={[
                styles.tabButtonText,
                activeTab === "filter" && styles.tabButtonTextActive,
              ]}
            >
              Màu Phim
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tabButton,
              activeTab === "crop" && styles.tabButtonActive,
            ]}
            onPress={() => setActiveTab("crop")}
          >
            <MaterialCommunityIcons
              name="crop"
              size={18}
              color={activeTab === "crop" ? COLORS.primary : "#8E8E93"}
            />
            <Text
              style={[
                styles.tabButtonText,
                activeTab === "crop" && styles.tabButtonTextActive,
              ]}
            >
              Cắt & Xoay
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tabButton,
              activeTab === "edit" && styles.tabButtonActive,
            ]}
            onPress={() => setActiveTab("edit")}
          >
            <MaterialIcons
              name="tune"
              size={18}
              color={activeTab === "edit" ? COLORS.primary : "#8E8E93"}
            />
            <Text
              style={[
                styles.tabButtonText,
                activeTab === "edit" && styles.tabButtonTextActive,
              ]}
            >
              Sửa Pro
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0F0F11", paddingTop: 55 },
  header: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "space-between",
  },
  pickImageButton: {
    flexDirection: "row",
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  buttonText: { color: COLORS.text, fontSize: 12, fontWeight: "600" },
  downloadIconAction: {
    width: 38,
    height: 38,
    backgroundColor: COLORS.primary,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
  },
  imageContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    paddingHorizontal: 20,
    marginVertical: 4,
  },
  cropFrameContainer: {
    position: "relative",
    backgroundColor: "#000",
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
  },
  visualBorderOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 1.2,
    borderColor: "rgba(255,255,255,0.4)",
    zIndex: 10,
  },
  hintText: { color: COLORS.textSecondary, fontSize: 13, textAlign: "center" },
  compareIconButton: {
    position: "absolute",
    bottom: 12,
    right: 12,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
  },
  toolbarContainer: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 14,
    paddingBottom: 25,
  },
  sliderSimulationWrapper: {
    paddingHorizontal: 30,
    marginBottom: 15,
    width: "100%",
    alignItems: "center",
  },
  sliderTextHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    paddingHorizontal: 10,
    marginBottom: 6,
  },
  sliderParamName: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },
  sliderParamValueрам: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: "700",
  },
  actualSliderComponent: { width: "100%", height: 30 },
  tabContentContainer: { height: 105, justifyContent: "center" },
  brandSelectorRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 10,
    marginBottom: 4,
  },
  brandTabBtn: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: 4 },
  brandTabActive: { backgroundColor: "rgba(255,255,255,0.06)" },
  brandTabText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: "500",
  },
  brandTabTextActive: { color: COLORS.text, fontWeight: "600" },
  filterCard: {
    alignItems: "center",
    marginHorizontal: 6,
    borderRadius: 8,
    width: 70,
    justifyContent: "center",
  },
  filterCardSelected: { backgroundColor: "rgba(255,255,255,0.04)" },
  filterThumbnailCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: "#444",
  },
  thumbnailSelected: { borderColor: COLORS.primary, borderWidth: 2 },
  filterName: {
    color: COLORS.textSecondary,
    fontSize: 10,
    textAlign: "center",
    width: "100%",
  },
  filterNameSelected: { color: COLORS.primary, fontWeight: "600" },
  cropModeOptionsPanel: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    paddingHorizontal: 16,
  },
  rotateActionCornerBtn: {
    alignItems: "center",
    justifyContent: "center",
    paddingRight: 14,
    height: 60,
    width: 75,
  },
  rotateActionText: {
    color: "#FFF",
    fontSize: 10,
    fontWeight: "600",
    marginTop: 4,
  },
  dividerVerticalLine: {
    width: 1,
    height: 40,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
  },
  cropRatioCard: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.02)",
    marginRight: 8,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.05)",
    width: 85,
  },
  cropRatioCardActive: {
    backgroundColor: "rgba(0, 122, 255, 0.08)",
    borderColor: COLORS.primary,
  },
  cropRatioText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: "500",
    marginTop: 4,
  },
  cropRatioTextActive: { color: COLORS.primary, fontWeight: "600" },
  toolsGridContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    paddingHorizontal: 10,
  },
  toolSelectCard: {
    alignItems: "center",
    justifyContent: "center",
    width: 70,
    height: 60,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.02)",
  },
  toolSelectCardActive: {
    backgroundColor: "rgba(0, 122, 255, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(0, 122, 255, 0.2)",
  },
  toolSelectText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: 4,
    fontWeight: "500",
  },
  toolSelectTextActive: { color: COLORS.primary, fontWeight: "600" },
  tabBarNavigator: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
    marginTop: 6,
  },
  tabButton: {
    flexDirection: "row",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginHorizontal: 6,
    alignItems: "center",
  },
  tabButtonActive: { backgroundColor: "rgba(0, 122, 255, 0.1)" },
  tabButtonText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: "600",
    marginLeft: 4,
  },
  tabButtonTextActive: { color: COLORS.primary },
});
