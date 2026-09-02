import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.8";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders,
    });
  }

  try {
    const { codigo } = await req.json();

    const adminCode = Deno.env.get("ADMIN_CODE");
    const adminEmail = Deno.env.get("ADMIN_EMAIL");
    const adminPassword = Deno.env.get("ADMIN_PASSWORD");

    if (!adminCode || !adminEmail || !adminPassword) {
      return new Response(
        JSON.stringify({
          sucesso: false,
          erro: "Configuração administrativa incompleta.",
        }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        },
      );
    }

    if (codigo !== adminCode) {
      return new Response(
        JSON.stringify({
          sucesso: false,
          erro: "Código inválido.",
        }),
        {
          status: 401,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        },
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    const supabase = createClient(
      supabaseUrl,
      supabaseAnonKey,
    );

    const { data, error } = await supabase.auth.signInWithPassword({
  email: adminEmail,
  password: adminPassword,
});

if (error) {
  return new Response(
    JSON.stringify({
      sucesso: false,
      erro: error.message,
    }),
    {
      status: 500,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
      },
    },
  );
}

    if (error || !data.session) {
      return new Response(
        JSON.stringify({
          sucesso: false,
          erro: "Não foi possível criar a sessão administrativa.",
        }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        },
      );
    }

    return new Response(
      JSON.stringify({
        sucesso: true,
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
      }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      },
    );
  } catch {
    return new Response(
      JSON.stringify({
        sucesso: false,
        erro: "Requisição inválida.",
      }),
      {
        status: 400,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      },
    );
  }
});