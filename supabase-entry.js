if (window.location.protocol !== "file:") {
  Promise.all([import("./supabase.js"), import("./account-auth.js")])
    .then(([{ supabase, supabaseConfigError }, { initializeAccountAuth }]) => {
      if (supabaseConfigError) {
        console.error(`Supabase is unavailable: ${supabaseConfigError}`);
      }
      initializeAccountAuth(supabase, supabaseConfigError);
    })
    .catch((error) => {
      console.error("Unable to initialize Supabase authentication.", error);
    });
}
