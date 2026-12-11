import {useEffect, useState} from 'react';

const formatDate = (dateString) => {
  const date = new Date(`${dateString}T00:00:00`);
  const weekdays = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${weekdays[date.getDay()]}, ${day}/${month}`;
};

export default function MyBookings({onBookRoom}) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmingId, setConfirmingId] = useState(null);
  useEffect(() => {
    let active = true;
    fetch('/api/bookings?owner=Nam')
      .then((response) => {
        if (!response.ok) throw new Error('Không tải được danh sách lịch');
        return response.json();
      })
      .then((data) => {
        if (active) {
          setBookings(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const cancelBooking = async (id) => {
    setError('');
    try {
      const response = await fetch(`/api/bookings/${id}/cancel`, {method: 'PATCH'});
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || 'Không thể hủy lịch');
      }
      setBookings((prev) => prev.filter((item) => item.id !== id));
      setConfirmingId(null);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <p className="status-text">Đang tải lịch đặt phòng...</p>;
  }

  return (
    <section className="my-bookings">
      {error && <p className="error-text">{error}</p>}
      {bookings.length === 0 ? (
        <div className="empty-state">
          <p>Không có lịch đặt phòng nào.</p>
          <button type="button" className="btn-primary" onClick={() => onBookRoom()}>
            Đặt phòng
          </button>
        </div>
      ) : (
        <div className="booking-list">
          {bookings.map((booking) => (
            <article key={booking.id} className="booking-card">
              <div className="booking-card-main">
                <div>
                  <h2 className="booking-title">{booking.title}</h2>
                  <p className="booking-room">{booking.roomName}</p>
                  <p className="booking-time">{formatDate(booking.date)}</p>
                  <p className="booking-time">{booking.startTime}–{booking.endTime}</p>
                </div>
                {confirmingId !== booking.id && (
                  <button
                    type="button"
                    className="btn-secondary btn-cancel"
                    onClick={() => setConfirmingId(booking.id)}
                  >
                    Hủy
                  </button>
                )}
              </div>
              {confirmingId === booking.id && (
                <div className="cancel-confirmation" role="group" aria-label="Xác nhận hủy lịch">
                  <button type="button" className="btn-primary" onClick={() => cancelBooking(booking.id)}>
                    Chắc chắn hủy
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => setConfirmingId(null)}>
                    Không hủy
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
