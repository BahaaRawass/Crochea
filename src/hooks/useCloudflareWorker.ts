import { useState } from "react";
import { supabaseClient } from "../utils/supabase";

export function useCloudflareWorker() {
    const [ImageSrc, setImageSrc] = useState<string | null>(null);
    const [Loading, setLoading] = useState<boolean>(false);
    const [Error, setError] = useState<string>("");

    function resetStates() {
        setLoading(false);
        setError("");
    }

    function SetError(error: string) {
        setError(error);
        setLoading(false);
    }

    async function GenerateImage(prompt: string) {
        resetStates();

        const { data, error } = await supabaseClient.functions.invoke<{
            result: { image: string };
        }>("generate_image", {
            body: { prompt: prompt.trim() },
        });

        if (error) return SetError(`Error generating image: ${error.message}`);
        const imageSrc = data
            ? `data:image/jpeg;base64,${data.result.image}`
            : null;

        setLoading(false);
        setImageSrc(imageSrc);
    }

    return {
        ImageSrc,
        Loading,
        Error,
        GenerateImage,
    };
}
