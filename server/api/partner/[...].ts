import type { H3Event } from "h3";
import type {
  CoursesResponse,
  AuthorsResponse,
  SectionsResponse,
  ErrorResponse,
} from "../../../types/partnerApi";

type PartnerApiResponse =
  | CoursesResponse
  | AuthorsResponse
  | SectionsResponse
  | ErrorResponse;

export default defineEventHandler(
  async (event: H3Event): Promise<PartnerApiResponse> => {
    const config = useRuntimeConfig();
    const token = config.partnerToken as string;

    if (!token) {
      throw createError({
        statusCode: 500,
        message:
          "Partner API token не настроен. Установите PARTNER_TOKEN в .env файле.",
      });
    }

    // Получаем оригинальный путь из параметров catch-all роута
    // В Nuxt catch-all роут `[...]` сохраняет весь путь в параметре `_`
    const pathParams = (event.context.params as { _?: string })?._ || "";
    // Формируем полный путь к API эндпоинту
    const apiPath = `/api/partner/${pathParams}`.replace(/\/+/g, "/"); // Нормализация путей

    // Получаем query параметры
    const query = getQuery(event);

    // Получаем метод запроса напрямую из event (getMethod устарел)
    const method = (event.method?.toUpperCase() || "GET") as "GET" | "HEAD" | "POST" | "PUT" | "PATCH" | "DELETE";

    // Формируем URL для внешнего API
    const baseUrl = (config.public.apiUrl as string) || "https://info-hit.ru";
    const queryString = new URLSearchParams(
      Object.entries(query).reduce((acc, [key, value]) => {
        if (value !== undefined && value !== null) {
          acc[key] = String(value);
        }
        return acc;
      }, {} as Record<string, string>)
    ).toString();

    const externalUrl = `${baseUrl}${apiPath}${
      queryString ? `?${queryString}` : ""
    }`;

    // Подготавливаем опции для запроса
    const fetchOptions: {
      method: "GET" | "HEAD" | "POST" | "PUT" | "PATCH" | "DELETE";
      headers: Record<string, string>;
      body?: string;
    } = {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    };

    // Для POST/PUT/PATCH запросов добавляем body
    if (method !== "GET" && method !== "HEAD") {
      try {
        const body = await readBody(event);
        if (body && Object.keys(body).length > 0) {
          fetchOptions.body = JSON.stringify(body);
        }
      } catch {
        // Если body пустой или не может быть прочитан, игнорируем
      }
    }

    try {
      const response = await $fetch<PartnerApiResponse>(
        externalUrl,
        fetchOptions
      );
      return response;
    } catch (error: unknown) {
      // Обработка ошибок с типизацией
      if (error && typeof error === "object" && "statusCode" in error) {
        const httpError = error as {
          statusCode: number;
          statusMessage?: string;
          message?: string;
          data?: unknown;
        };
        throw createError({
          statusCode: httpError.statusCode,
          message:
            httpError.message || httpError.statusMessage || "Ошибка при запросе к Partner API",
          data: httpError.data,
        });
      }

      throw createError({
        statusCode: 500,
        message: "Неизвестная ошибка при запросе к Partner API",
        data: error,
      });
    }
  }
);
