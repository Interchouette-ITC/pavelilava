//! Idempotent seed runner for Pavel Ilava collections, artworks, slides, settings, and admin.

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    tracing_subscriber::fmt().with_target(false).init();
    let pool = pavelilava_persist::pool_from_env().await?;
    pavelilava_persist::run_migrations(&pool).await?;
    pavelilava_persist::seed::seed_all(&pool).await?;
    tracing::info!("seed completed");
    Ok(())
}
