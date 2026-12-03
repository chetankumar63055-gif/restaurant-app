import {useState, useEffect} from 'react'
import './App.css'

const App = () => {
  const [isLoading, setIsLoading] = useState(true)
  const [restaurantData, setRestaurantData] = useState(null)
  const [activeCategoryId, setActiveCategoryId] = useState('')
  const [cartItems, setCartItems] = useState({})

  useEffect(() => {
    const fetchMenuDetails = async () => {
      const apiUrl =
        'https://apis2.ccbp.in/restaurant-app/restaurant-menu-list-details'
      const response = await fetch(apiUrl)
      if (response.ok) {
        const data = await response.json()
        const restaurant = data[0]
        setRestaurantData(restaurant)
        if (
          restaurant.table_menu_list &&
          restaurant.table_menu_list.length > 0
        ) {
          setActiveCategoryId(restaurant.table_menu_list[0].menu_category_id)
        }
        setIsLoading(false)
      }
    }
    fetchMenuDetails()
  }, [])

  const onIncrement = dishId => {
    setCartItems(prev => ({
      ...prev,
      [dishId]: (prev[dishId] || 0) + 1,
    }))
  }

  const onDecrement = dishId => {
    setCartItems(prev => {
      const currentCount = prev[dishId] || 0
      if (currentCount <= 0) return prev
      return {
        ...prev,
        [dishId]: currentCount - 1,
      }
    })
  }

  const totalCartCount = Object.values(cartItems).reduce(
    (sum, count) => sum + count,
    0,
  )

  if (isLoading || !restaurantData) {
    return (
      <div className='loader-container'>
        <p>Loading...</p>
      </div>
    )
  }

  const {restaurant_name: restaurantName, table_menu_list: tableMenuList} =
    restaurantData

  const activeCategory = tableMenuList.find(
    category => category.menu_category_id === activeCategoryId,
  )

  const categoryDishes = activeCategory ? activeCategory.category_dishes : []

  return (
    <div className='app-container'>
      <header className='navbar'>
        <h1 className='restaurant-name'>{restaurantName}</h1>
        <div className='orders-container'>
          <p className='my-orders-text'>My Orders</p>
          <div className='cart-icon-container'>
            <svg
              className='cart-icon'
              viewBox='0 0 24 24'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
            >
              <circle cx='9' cy='21' r='1' />
              <circle cx='20' cy='21' r='1' />
              <path d='M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6' />
            </svg>
            <span className='cart-badge'>{totalCartCount}</span>
          </div>
        </div>
      </header>

      <nav className='tabs-container'>
        <ul className='tabs-list'>
          {tableMenuList.map(category => {
            const isActive = category.menu_category_id === activeCategoryId
            return (
              <li key={category.menu_category_id} className='tab-item'>
                <button
                  type='button'
                  className={`tab-button ${isActive ? 'active-tab' : ''}`}
                  onClick={() => setActiveCategoryId(category.menu_category_id)}
                >
                  {category.menu_category}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <main className='dishes-container'>
        <ul className='dishes-list'>
          {categoryDishes.map(dish => {
            const quantity = cartItems[dish.dish_id] || 0
            const hasAddons = dish.addonCat && dish.addonCat.length > 0

            return (
              <li key={dish.dish_id} className='dish-card'>
                <div className='dish-info-left'>
                  <span
                    className={`dish-type-badge ${
                      dish.dish_Type === 2 ? 'veg' : 'non-veg'
                    }`}
                  >
                    <span className='dish-type-dot' />
                  </span>
                  <div className='dish-details'>
                    <h2 className='dish-name'>{dish.dish_name}</h2>
                    <p className='dish-price'>
                      {dish.dish_currency} {dish.dish_price}
                    </p>
                    <p className='dish-description'>{dish.dish_description}</p>
                    {dish.dish_Availability ? (
                      <div className='counter-container'>
                        <button
                          type='button'
                          className='counter-btn'
                          onClick={() => onDecrement(dish.dish_id)}
                        >
                          -
                        </button>
                        <p className='counter-value'>{quantity}</p>
                        <button
                          type='button'
                          className='counter-btn'
                          onClick={() => onIncrement(dish.dish_id)}
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <p className='not-available-text'>Not available</p>
                    )}
                    {hasAddons && (
                      <p className='customizations-text'>
                        Customizations available
                      </p>
                    )}
                  </div>
                </div>

                <div className='dish-info-right'>
                  <p className='dish-calories'>{dish.dish_calories} calories</p>
                  <img
                    src={dish.dish_image}
                    alt={dish.dish_name}
                    className='dish-image'
                  />
                </div>
              </li>
            )
          })}
        </ul>
      </main>
    </div>
  )
}

export default App
