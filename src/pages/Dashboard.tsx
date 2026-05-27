export function Dashboard() {
  return (
    <div className="panel column">
      <div className="panel-head">
        <div>
          <p className="eyebrow">Панель</p>
          <h2>Быстрые действия</h2>
        </div>
      </div>
      <p className="muted">
        Выберите раздел в меню слева: пользователи, команды, отделы, должности. Все запросы требуют
        Bearer-токен из Keycloak.
      </p>
    </div>
  )
}
