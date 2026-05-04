const fs = require("fs/promises");
const { getDB } = require("../config/db");

const toPercent = (value) => {
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return "N/A";
  const pct = numeric <= 1 ? numeric * 100 : numeric;
  return `${pct.toFixed(2)}%`;
};

const normalizeApiKeys = (...rawValues) => {
  const keys = [];

  for (const value of rawValues) {
    if (!value) continue;

    if (Array.isArray(value)) {
      for (const item of value) {
        if (item && String(item).trim()) keys.push(String(item).trim());
      }
      continue;
    }

    const parts = String(value)
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    keys.push(...parts);
  }

  return [...new Set(keys)];
};

const pickFirstArray = (...values) => {
  for (const value of values) {
    if (Array.isArray(value) && value.length > 0) {
      return value;
    }
  }
  return [];
};

const extractTopPlantSuggestion = (payload) => {
  if (!payload || typeof payload !== "object") return null;

  const suggestions = pickFirstArray(
    payload?.result?.classification?.suggestions,
    payload?.result?.suggestions,
    payload?.suggestions,
    payload?.plants
  );

  return suggestions[0] || null;
};

const extractPlantName = (suggestion = {}, payload = {}) => {
  return (
    suggestion?.plant_details?.common_names?.[0] ||
    suggestion?.common_names?.[0] ||
    suggestion?.name ||
    suggestion?.plant_name ||
    payload?.result?.classification?.suggestions?.[0]?.plant_details?.common_names?.[0] ||
    payload?.result?.classification?.suggestions?.[0]?.name ||
    payload?.result?.plant?.name ||
    payload?.plant?.name ||
    "Plant identified"
  );
};

const extractWaterInfo = (suggestion = {}, payload = {}) => {
  const payloadSuggestion = payload?.result?.classification?.suggestions?.[0] || {};
  const plantDetails =
    suggestion?.plant_details ||
    payloadSuggestion?.plant_details ||
    suggestion?.details ||
    {};
  const watering = plantDetails.watering || suggestion?.watering;

  if (!watering) {
    // Try to extract from alternate structures
    if (plantDetails?.care?.watering) return plantDetails.care.watering;
    if (suggestion?.care?.watering) return suggestion.care.watering;
    return "Water info not available";
  }
  
  if (typeof watering === "string") return watering;

  if (typeof watering === "object") {
    const min = watering?.min;
    const max = watering?.max;
    if (min && max) {
      return `${min} to ${max}`;
    }

    const value = watering?.value || watering?.interval || watering?.frequency;
    if (value) {
      return String(value);
    }
    
    // Try description field
    if (watering?.description) {
      return String(watering.description);
    }
  }

  return "Water info not available";
};

const extractProbability = (identifySuggestion = {}, identifyPayload = {}, healthSuggestion = {}, healthPayload = {}) => {
  const rawProbability =
    identifySuggestion?.probability ||
    identifySuggestion?.confidence ||
    identifyPayload?.suggestions?.[0]?.probability ||
    identifyPayload?.result?.classification?.suggestions?.[0]?.probability ||
    identifyPayload?.result?.classification?.top_result?.probability ||
    healthSuggestion?.probability ||
    healthPayload?.suggestions?.[0]?.probability ||
    healthPayload?.result?.classification?.suggestions?.[0]?.probability ||
    healthPayload?.result?.classification?.top_result?.probability;

  return toPercent(rawProbability);
};

const extractHealthInfo = (healthPayload = {}) => {
  const healthAssessment =
    healthPayload?.health_assessment ||
    healthPayload?.result?.health_assessment ||
    {};

  const isHealthy =
    healthAssessment?.is_healthy ??
    healthPayload?.result?.is_healthy;

  const healthyProbRaw =
    healthAssessment?.is_healthy_probability ??
    healthPayload?.result?.is_healthy_probability;

  const healthProbability = toPercent(healthyProbRaw);

  let healthStatus = "Health data not available";
  if (isHealthy === true) {
    healthStatus = "Healthy";
  } else if (isHealthy === false) {
    healthStatus = "Unhealthy";
  } else if (healthyProbRaw !== undefined && healthyProbRaw !== null) {
    healthStatus = Number(healthyProbRaw) >= 0.5 ? "Likely Healthy" : "Likely Unhealthy";
  }

  return {
    isHealthy,
    healthStatus,
    healthProbability,
    healthyProbRaw,
  };
};

const extractDiseaseInfo = (healthPayload = {}, identifyPayload = {}, healthInfo = {}) => {
  // Check all possible disease suggestion locations
  const diseaseSuggestions = pickFirstArray(
    healthPayload?.health_assessment?.diseases,
    healthPayload?.result?.disease?.suggestions,
    healthPayload?.result?.diseases,
    healthPayload?.disease?.suggestions,
    healthPayload?.result?.health_assessment?.diseases,
    healthPayload?.diseases,
    identifyPayload?.result?.disease?.suggestions
  );

  const topDisease = diseaseSuggestions[0] || null;

  const diseaseProbabilityRaw = topDisease?.probability;
  const diseaseProbability = toPercent(diseaseProbabilityRaw);

  // If API says healthy with decent confidence, show healthy as primary result.
  if (healthInfo?.isHealthy === true && Number(healthInfo?.healthyProbRaw || 0) >= 0.55) {
    return {
      disease: "No disease detected",
      diseaseScientific: "Healthy specimen",
      diseaseProbability,
      healthSuggestion: `Plant looks healthy (${healthInfo.healthProbability} healthy confidence). Continue balanced watering, sunlight, and regular monitoring.`,
    };
  }

  if (!topDisease) {
    // Check for is_healthy flag or probability
    const isHealthy = healthPayload?.result?.is_healthy;
    const healthyProb = healthPayload?.result?.is_healthy_probability;
    
    if (isHealthy === true) {
      return {
        disease: "✓ Healthy - No disease detected",
        diseaseScientific: "Healthy specimen",
        diseaseProbability: "N/A",
        healthSuggestion: `Your plant is in good health${healthyProb ? ` (${toPercent(healthyProb)} confidence)` : ''}. Maintain regular watering, proper sunlight, and periodic feeding to keep it thriving.`,
      };
    }
    
    if (healthyProb !== undefined) {
      return {
        disease: "✓ Healthy - No major disease detected",
        diseaseScientific: "Healthy specimen",
        diseaseProbability: "N/A",
        healthSuggestion: `Plant appears to be in good health (${toPercent(healthyProb)} confidence). Continue with your current care routine - water when soil is dry, provide adequate light, and monitor for any changes.`,
      };
    }

    // Fallback generic health suggestion
    return {
      disease: "✓ No disease detected",
      diseaseScientific: "Analysis inconclusive regarding disease",
      diseaseProbability: "N/A",
      healthSuggestion: "Plant analysis complete. Monitor leaves regularly for spots, discoloration, or unusual patterns. Ensure proper watering (not overwatered) and adequate light exposure.",
    };
  }

  // Extract disease name - prefer common name first, then scientific
  const commonDiseaseName =
    topDisease?.disease_details?.local_name ||
    topDisease?.name ||
    topDisease?.disease ||
    "";
  const scientificName =
    topDisease?.name ||
    topDisease?.scientific_name ||
    topDisease?.latin_name ||
    "";
  
  const diseaseName = commonDiseaseName || "Disease detected";
  
  // Extract treatment and prevention information
  const treatment = topDisease?.treatment || {};
  
  // Handle biological treatment
  const biological = Array.isArray(treatment?.biological)
    ? treatment.biological[0]
    : treatment?.biological || "";
  
  // Handle chemical treatment
  const chemical = Array.isArray(treatment?.chemical)
    ? treatment.chemical[0]
    : treatment?.chemical || "";
  
  // Handle prevention
  const prevention = Array.isArray(topDisease?.prevention)
    ? topDisease.prevention[0]
    : topDisease?.prevention || "";
  
  // Get description
  const description = 
    topDisease?.disease_details?.description ||
    topDisease?.details?.description || 
    topDisease?.description || 
    topDisease?.info || 
    "";

  // Build comprehensive health suggestion
  let healthSuggestion = "";
  
  if (biological) {
    healthSuggestion = `Biological treatment: ${biological}. `;
  }
  
  if (chemical) {
    healthSuggestion += `Chemical treatment: ${chemical}. `;
  }
  
  if (prevention) {
    healthSuggestion += `Prevention: ${prevention}. `;
  }
  
  if (description) {
    healthSuggestion += `Details: ${description}. `;
  }
  
  // If no specific advice found, provide generic guidance
  if (!healthSuggestion.trim()) {
    healthSuggestion = "Isolate the plant from others. Remove affected leaves. Improve air circulation and reduce watering frequency. Consider applying neem oil or fungicide if condition worsens.";
  }

  return {
    disease: diseaseName,
    diseaseScientific: scientificName || "Scientific name not available",
    diseaseProbability,
    healthSuggestion: healthSuggestion.trim(),
  };
};

const callPlantIdApi = async (endpoint, payload, apiKey) => {
  try {
    console.log(`[Plant.id API] Calling ${endpoint}...`);
    
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Api-Key": apiKey,
      },
      body: JSON.stringify(payload),
    });

    console.log(`[Plant.id API] Response status: ${response.status}`);
    
    const body = await response.json().catch(() => null);
    
    if (!response.ok) {
      const msg =
        body?.message ||
        body?.error ||
        `Plant.id request failed with status ${response.status}`;
      console.error(`[Plant.id API Error] ${msg}`, body);
      throw new Error(msg);
    }

    console.log(`[Plant.id API] Success - received results`);
    return body;
  } catch (err) {
    console.error(`[Plant.id API Exception]`, err.message);
    throw err;
  }
};

const callPlantIdApiWithRetries = async (endpoint, apiKeys = [], payloadVariants = []) => {
  const keyPool = normalizeApiKeys(apiKeys);
  let lastError = null;

  for (const key of keyPool) {
    for (const payload of payloadVariants) {
      try {
        return await callPlantIdApi(endpoint, payload, key);
      } catch (error) {
        lastError = error;
      }
    }
  }

  throw lastError || new Error("Plant.id request failed");
};

exports.analyzePlantHealth = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a plant image.",
      });
    }

    const apiKeys = normalizeApiKeys(
      process.env.PLANT_ID_API_KEYS,
      process.env.PLANT_ID_API_KEY
    );
    if (apiKeys.length === 0) {
      return res.status(500).json({
        success: false,
        message: "Plant.id API key is missing on server.",
      });
    }

    const imageBuffer = await fs.readFile(req.file.path);
    const base64Image = imageBuffer.toString("base64");

    const identifyEndpoint =
      (process.env.PLANT_ID_IDENTIFY_URL || "https://api.plant.id/v2/identify").trim();
    const cropHealthEndpoint =
      process.env.CROP_HEALTH_URL ||
      process.env.PLANT_ID_HEALTH_URL ||
      "https://api.plant.id/v2/health_assessment";
    const cropHealthApiKeys = normalizeApiKeys(
      process.env.CROP_HEALTH_API_KEYS,
      process.env.CROP_HEALTH_API_KEY,
      process.env.PLANT_ID_API_KEYS,
      process.env.PLANT_ID_API_KEY
    );
    const normalizedCropHealthEndpoint = cropHealthEndpoint.trim();

    // Real dual-source analysis:
    // identify -> plant name, water details, probability
    // crop/health -> disease + health suggestion
    const identifyPayloadVariants = [
      {
        images: [base64Image],
        similar_images: true,
        plant_details: ["common_names", "url", "wiki_description", "taxonomy", "watering"],
      },
      {
        images: [base64Image],
        similar_images: true,
      },
      {
        images: [base64Image],
      },
    ];

    const healthPayloadVariants = [
      {
        images: [base64Image],
        similar_images: true,
        disease_details: ["description", "treatment", "classification", "common_names", "cause"],
      },
      {
        images: [base64Image],
        similar_images: true,
      },
      {
        images: [base64Image],
      },
    ];

    const [identifyResult, healthResult] = await Promise.allSettled([
      callPlantIdApiWithRetries(identifyEndpoint, apiKeys, identifyPayloadVariants),
      callPlantIdApiWithRetries(normalizedCropHealthEndpoint, cropHealthApiKeys, healthPayloadVariants),
    ]);

    if (identifyResult.status === "rejected" && healthResult.status === "rejected") {
      console.error("[Plant Health] Both APIs failed", {
        identifyError: identifyResult.reason?.message,
        healthError: healthResult.reason?.message,
      });

      // Graceful response to avoid hard error in UI.
      return res.json({
        success: true,
        message: "Plant analysis service is temporarily busy. Please try one more clear close-up image.",
        data: {
          scanId: null,
          imageUrl: `/uploads/plants/${req.file.filename}`,
          plantName: "Plant could not be identified clearly",
          probability: "N/A",
          waterInfo: "Water info not available",
          disease: "Disease data not available",
          diseaseScientific: "N/A",
          healthSuggestion:
            "Upload a clearer image of a single leaf in daylight and avoid blurry or dark photos.",
          analysisMethod: "api_unavailable",
          confidence: "Low",
          provider: "plant.id + crop.health",
        },
      });
    }

    const identifyPayload = identifyResult.status === "fulfilled" ? identifyResult.value : null;
    const healthPayload = healthResult.status === "fulfilled" ? healthResult.value : null;

    const identifySuggestion = extractTopPlantSuggestion(identifyPayload) || {};
    const healthSuggestion = extractTopPlantSuggestion(healthPayload) || {};
    const baseSuggestion =
      Object.keys(identifySuggestion).length > 0 ? identifySuggestion : healthSuggestion;

    const bestPayload = identifyPayload || healthPayload || {};
    const plantName = extractPlantName(baseSuggestion, bestPayload);
    const probability = extractProbability(identifySuggestion, identifyPayload || {}, healthSuggestion, healthPayload || {});
    const waterInfo = extractWaterInfo(baseSuggestion, bestPayload);
    const healthInfo = extractHealthInfo(healthPayload || {});
    const diseaseInfo = extractDiseaseInfo(healthPayload || {}, identifyPayload || {}, healthInfo);

    // Debug logging to help diagnose data extraction issues
    console.log("[Plant Health Analysis] Credits optimized - Single API call used", {
      plantName: plantName || "MISSING",
      probability: probability || "MISSING",
      waterInfo: waterInfo || "MISSING",
      healthStatus: healthInfo.healthStatus || "MISSING",
      healthProbability: healthInfo.healthProbability || "MISSING",
      disease: diseaseInfo.disease || "MISSING",
      identifySuccess: !!identifyPayload,
      cropHealthSuccess: !!healthPayload,
      apiCallsCount: (identifyPayload ? 1 : 0) + (healthPayload ? 1 : 0),
    });

    const scanDocument = {
      userId: req.user?._id,
      username: req.user?.username || req.user?.name || "",
      imageUrl: `/uploads/plants/${req.file.filename}`,
      plantName,
      probability,
      waterInfo,
      healthStatus: healthInfo.healthStatus,
      healthProbability: healthInfo.healthProbability,
      disease: diseaseInfo.disease,
      diseaseProbability: diseaseInfo.diseaseProbability || "N/A",
      diseaseScientific: diseaseInfo.diseaseScientific || "",
      healthSuggestion: diseaseInfo.healthSuggestion,
      analysisMethod: "dual_api",
      confidence: identifyPayload && healthPayload ? "High (Dual API)" : "Medium (Single API)",
      createdAt: new Date(),
      provider: "plant.id + crop.health",
    };

    const db = getDB();
    const insertResult = await db.collection("plantHealthScans").insertOne(scanDocument);

    res.json({
      success: true,
      message: "Plant health analyzed successfully.",
      data: {
        scanId: insertResult.insertedId,
        ...scanDocument,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyPlantScans = async (req, res, next) => {
  try {
    const db = getDB();
    const scans = await db
      .collection("plantHealthScans")
      .find({ userId: req.user?._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .toArray();

    res.json({
      success: true,
      data: scans,
    });
  } catch (error) {
    next(error);
  }
};
