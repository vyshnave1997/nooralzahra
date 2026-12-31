import Link from 'next/link';

/** Body of the 404 page. */
export default function NotFoundContent() {
  return (
    <section>
      <div className="container text-center">
        <h1>Page not found</h1>
        <p>This page doesn’t exist or has moved. These links may help:</p>
        <p>
          <Link href="/">Home</Link> · <Link href="/services">Services</Link> · <Link href="/branches">Our clinics</Link> ·{' '}
          <Link href="/dentists">Our doctors</Link> · <Link href="/contact">Contact</Link>
        </p>
        <a href="#booking" className="btn-main fx-slide"><span>Book Appointment</span></a>
      </div>
    </section>
  );
}
