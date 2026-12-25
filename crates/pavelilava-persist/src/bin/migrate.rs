//! Runs PostgreSQL migrations for Pavel Ilava.

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    tracing_subscriber::fmt().with_target(false).init();
    let pool = pavelilava_persist::pool_from_env().await?;
    pavelilava_persist::run_migrations(&pool).await?;
    tracing::info!("migrations applied");
    Ok(())
}
