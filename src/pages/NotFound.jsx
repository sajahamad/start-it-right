import Button from '../components/Button.jsx';
import PageMeta from '../components/PageMeta.jsx';

function NotFound() {
  return (
    <section className="px-6 py-24 text-center">
      <PageMeta title="الصفحة غير موجودة" noIndex />
      <h1 className="mb-3 text-4xl font-extrabold text-ink">404</h1>
      <p className="mb-6 text-muted">الصفحة اللي بتدور عليها مش موجودة، يمكن الرابط غلط أو انحذفت.</p>
      <Button to="/">ارجع للرئيسية</Button>
    </section>
  );
}

export default NotFound;
