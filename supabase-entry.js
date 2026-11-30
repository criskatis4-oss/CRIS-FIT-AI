if (window.location.protocol !== "file:") {
  import("./supabase.js")
    .then(({ supabaseConfigError }) => {
      if (supabaseConfigError) {
        console.error(`Supabase is unavailable: ${supabaseConfigError}`);
      }
    })
    .catch((error) => {
      console.error("Unable to load the Supabase client.", error);
    });
}
