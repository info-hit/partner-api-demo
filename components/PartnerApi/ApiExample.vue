<script setup lang="ts">
import { computed, ref, onMounted } from "vue";
import { codeToHtml } from "shiki";
import type { ApiParameterValue } from "../../types/partnerApi";
import type { Query } from "../../composables/usePartnerApi";

interface ParameterInfo {
  name: string;
  description?: string;
  required?: boolean;
  type?: string;
  defaultValue?: ApiParameterValue;
  enum?: string[];
  example?: ApiParameterValue;
}

interface Props {
  method?: "GET" | "POST";
  endpoint: string;
  params?: Query | string;
  description?: string;
  title?: string;
  parameters?: ParameterInfo[] | string;
  showParamsTable?: boolean;
  realToken?: string | null;
}

const props = withDefaults(defineProps<Props>(), {
  method: "GET",
  description: "",
  title: "",
  showParamsTable: true,
});

// Parse props if they are JSON strings
const parsedParams = computed(() => {
  if (typeof props.params === "string") {
    try {
      return JSON.parse(props.params);
    } catch (e) {
      console.error("Failed to parse params:", e);
      return {};
    }
  }
  return props.params || {};
});

const parsedParameters = computed(() => {
  if (typeof props.parameters === "string") {
    try {
      return JSON.parse(props.parameters);
    } catch (e) {
      console.error("Failed to parse parameters:", e);
      return [];
    }
  }
  return props.parameters || [];
});

const activeTab = ref<"js" | "php">("js");
const jsHighlighted = ref("");
const phpHighlighted = ref("");

// Highlight code with Shiki
onMounted(async () => {
  try {
    jsHighlighted.value = await codeToHtml(jsExample.value, {
      lang: "javascript",
      theme: "github-dark",
    });
    phpHighlighted.value = await codeToHtml(phpExample.value, {
      lang: "php",
      theme: "github-dark",
    });
  } catch (e) {
    console.error("Shiki highlighting error:", e);
    // Fallback to plain text
    jsHighlighted.value = jsExample.value;
    phpHighlighted.value = phpExample.value;
  }
});

const setActiveTab = (tab: "js" | "php") => {
  activeTab.value = tab;
};

const isActiveTab = (tab: "js" | "php") => {
  return activeTab.value === tab;
};

const copyToClipboard = () => {
  if (typeof window === "undefined") return;
  const text = activeTab.value === "js" ? jsExample.value : phpExample.value;
  window.navigator?.clipboard?.writeText(text).catch(() => {
    console.error("Failed to copy to clipboard");
  });
};

const queryString = computed(() => {
  if (!parsedParams.value || Object.keys(parsedParams.value).length === 0)
    return "";
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(parsedParams.value)) {
    if (v === undefined || v === null) continue;
    if (Array.isArray(v)) {
      qs.set(k, v.join(","));
    } else if (typeof v === "boolean") {
      qs.set(k, v ? "true" : "false");
    } else {
      qs.set(k, String(v));
    }
  }
  return qs.toString();
});

const fullUrl = computed(() => {
  const base = "https://info-hit.ru";
  const qs = queryString.value;
  return `${base}${props.endpoint}${qs ? `?${qs}` : ""}`;
});

const tokenToUse = computed(() => props.realToken || "YOUR_TOKEN_HERE");

const jsExample = computed(() => {
  if (props.method === "GET") {
    return `const response = await fetch('${fullUrl.value}', {
  headers: {
    'Authorization': 'Bearer ${tokenToUse.value}',
    'Accept': 'application/json',
  },
})

const data = await response.json()
console.log(data)`;
  } else {
    const body = JSON.stringify(parsedParams.value || {}, null, 2);
    return `const response = await fetch('https://info-hit.ru${
      props.endpoint
    }', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ${tokenToUse.value}',
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  body: JSON.stringify(${body.replace(/^/gm, "    ")}),
})

const data = await response.json()
console.log(data)`;
  }
});

const phpExample = computed(() => {
  if (props.method === "GET") {
    return `<?php
$url = '${fullUrl.value}';
$token = '${tokenToUse.value}';

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Authorization: Bearer ' . $token,
    'Accept: application/json',
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode === 200) {
    $data = json_decode($response, true);
    print_r($data);
} else {
    echo "Error: HTTP $httpCode\\n";
}`;
  } else {
    const body = JSON.stringify(parsedParams.value || {}, null, 2);
    const bodyLines = body
      .split("\n")
      .map((line) => "    " + line)
      .join("\n");
    return `<?php
$url = 'https://info-hit.ru${props.endpoint}';
$token = '${tokenToUse.value}';
$data = ${bodyLines};

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Authorization: Bearer ' . $token,
    'Content-Type: application/json',
    'Accept: application/json',
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode === 200) {
    $result = json_decode($response, true);
    print_r($result);
} else {
    echo "Error: HTTP $httpCode\\n";
}`;
  }
});
</script>

<template>
  <div
    class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden"
  >
    <div class="p-4 border-b border-gray-200 bg-gray-50">
      <div class="flex items-center justify-between">
        <div>
          <div class="flex items-center gap-2">
            <span
              class="px-2 py-0.5 rounded text-xs font-bold bg-emerald-100 text-emerald-700"
              >{{ props.method }}</span
            >
            <code class="text-sm text-gray-700">{{ props.endpoint }}</code>
          </div>
          <p v-if="props.description" class="text-sm text-gray-600 mt-1">
            {{ props.description }}
          </p>
        </div>
      </div>
    </div>

    <!-- Parameters documentation -->
    <div
      v-if="props.showParamsTable && parsedParameters.length > 0"
      class="p-4 border-b border-gray-200 bg-gray-50"
    >
      <h4 class="text-sm font-bold text-gray-900 mb-3">Параметры</h4>
      <div class="overflow-x-auto">
        <table class="min-w-full text-sm">
          <thead>
            <tr class="border-b border-gray-300">
              <th class="text-left py-2 px-3 font-bold text-gray-700">
                Параметр
              </th>
              <th class="text-left py-2 px-3 font-bold text-gray-700">Тип</th>
              <th class="text-left py-2 px-3 font-bold text-gray-700">
                Обязательный
              </th>
              <th class="text-left py-2 px-3 font-bold text-gray-700">
                Описание
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr v-for="param in parsedParameters" :key="param.name">
              <td class="py-2 px-3">
                <code class="text-emerald-700 font-semibold">{{
                  param.name
                }}</code>
              </td>
              <td class="py-2 px-3 text-gray-600">
                <span
                  v-if="param.enum && param.enum.length > 0"
                  class="text-xs"
                >
                  {{ param.type || "string" }}: {{ param.enum.join(" | ") }}
                </span>
                <span v-else>{{ param.type || "string" }}</span>
              </td>
              <td class="py-2 px-3">
                <span v-if="param.required" class="text-red-600 font-bold"
                  >✓</span
                >
                <span v-else class="text-gray-400">-</span>
              </td>
              <td class="py-2 px-3 text-gray-600">
                <div>{{ param.description || "-" }}</div>
                <div
                  v-if="param.example !== undefined"
                  class="text-xs text-gray-500 mt-1"
                >
                  Пример:
                  <code class="text-emerald-700">{{
                    typeof param.example === "object"
                      ? JSON.stringify(param.example)
                      : param.example
                  }}</code>
                </div>
                <div
                  v-if="param.defaultValue !== undefined"
                  class="text-xs text-gray-500 mt-1"
                >
                  По умолчанию:
                  <code class="text-gray-700">{{ param.defaultValue }}</code>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="border-b border-gray-200">
      <div class="flex">
        <button
          @click="setActiveTab('js')"
          :class="[
            'px-4 py-2 text-sm font-semibold transition-colors',
            isActiveTab('js')
              ? 'text-emerald-700 border-b-2 border-emerald-600 bg-emerald-50'
              : 'text-gray-600 hover:text-gray-900',
          ]"
        >
          JavaScript
        </button>
        <button
          @click="setActiveTab('php')"
          :class="[
            'px-4 py-2 text-sm font-semibold transition-colors',
            isActiveTab('php')
              ? 'text-emerald-700 border-b-2 border-emerald-600 bg-emerald-50'
              : 'text-gray-600 hover:text-gray-900',
          ]"
        >
          PHP
        </button>
      </div>
    </div>

    <div class="relative">
      <div
        v-if="isActiveTab('js')"
        class="p-4 bg-gray-900 text-sm overflow-x-auto"
        v-html="jsHighlighted || jsExample"
      ></div>
      <div
        v-if="isActiveTab('php')"
        class="p-4 bg-gray-900 text-sm overflow-x-auto"
        v-html="phpHighlighted || phpExample"
      ></div>

      <button
        @click="copyToClipboard"
        class="absolute top-2 right-2 px-2 py-1 text-xs bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors"
        title="Копировать"
      >
        📋 Копировать
      </button>
    </div>
  </div>
</template>

<style scoped>
:deep(pre) {
  margin: 0;
  padding: 0;
  background: transparent !important;
}

:deep(code) {
  font-family: "Fira Code", "Consolas", "Monaco", monospace;
}
</style>
