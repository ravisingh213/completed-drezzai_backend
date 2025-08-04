const imageEhancement = async (inputBufferImg, size) => {
  try {
    const { Client } = await import("@gradio/client");

    const inputBlobImg = new Blob([inputBufferImg], { type: "image/png" });

    const client = await Client.connect(
      "https://jzniw1ebfhgt5r-7862.proxy.runpod.net/"
    );
    const result = await client.predict("/predict", {
      image: inputBlobImg,
      size: size,
    });

    console.log(result.data);

    return result;
  } catch (error) {
    console.error("❌ Error:", error.message);
    throw new Error(error.message);
  }
};

module.exports = { imageEhancement };
